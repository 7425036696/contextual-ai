'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation'; // Import useRouter
import {
  Send,
  FileText,
  Link,
  X,
  User,
  Bot,
  Loader2,
  CheckCircle,
  AlertCircle,
  Menu,
  Eye,
  Trash2,
  LogIn,
  LogOut,
  Upload,
  Globe,
  Type
} from 'lucide-react';
import { auth } from '@/firebase/config';
import { useAuthState } from 'react-firebase-hooks/auth';
import { signOut } from 'firebase/auth';

import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';


/*********** TYPES ***********/
interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  attachments?: UploadedFile[];
  sources?: DocumentSource[];
  userId?: string;
}

interface UploadedFile {
  id: string;
  name: string;
  type: 'pdf' | 'text' | 'url';
  size?: number;
  status: 'uploading' | 'success' | 'error';
  url?: string;
  error?: string;
  collectionId?: string;
  preview?: string;
  uploadedAt?: Date;
}

interface DocumentSource {
  content: string;
  metadata: any;
  score: number;
}


/*********** CONSTANTS ***********/
const MAX_PDF_SIZE = 5 * 1024 * 1024; // 5MB
const PREVIEW_LENGTH = 200;

/*********** API HELPERS ***********/
const ragAPI = {
  uploadDocument: async (formData: FormData) => {
    const response = await fetch('/api/documents/upload', {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },

  chat: async (request: { message: string; collectionId: string; conversationHistory: any[] }) => {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },

  deleteCollection: async (collectionId: string) => {
    const response = await fetch('/api/collections', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collectionId }),
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },
};

/*********** MODAL COMPONENTS ***********/
const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({
  title,
  onClose,
  children
}) => (
  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
    <div className="w-full max-w-md bg-gradient-to-br from-slate-900/95 to-slate-800/95 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-xl text-white">{title}</h3>
        <button 
          onClick={onClose}
          className="p-2 rounded-xl hover:bg-white/10 transition-colors duration-200"
        >
          <X className="w-5 h-5 text-gray-400 hover:text-white transition-colors" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

const formatBytes = (bytes?: number) => {
  if (!bytes) return '';
  const kb = bytes / 1024;
  return kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb.toFixed(1)} KB`;
};

const PreviewModal: React.FC<{ file: UploadedFile; onClose: () => void }> = ({ file, onClose }) => (
  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
    <div className="w-full max-w-4xl bg-gradient-to-br from-slate-900/95 to-slate-800/95 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-xl text-white">Document Preview</h3>
        <button 
          onClick={onClose}
          className="p-2 rounded-xl hover:bg-white/10 transition-colors duration-200"
        >
          <X className="w-6 h-6 text-gray-400 hover:text-white transition-colors" />
        </button>
      </div>
      <div className="mb-6">
        <div className="flex items-center gap-3 text-sm text-gray-300 mb-4">
          <span className="font-medium text-white text-lg">{file.name}</span>
          {file.size && <span className="px-2 py-1 bg-white/10 rounded-lg">({formatBytes(file.size)})</span>}
          <span className="text-xs bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 px-3 py-1 rounded-full uppercase font-medium">{file.type}</span>
        </div>
      </div>
      <div className="max-h-96 overflow-y-auto bg-black/40 backdrop-blur-sm rounded-xl p-6 border border-white/10">
        <pre className="text-sm text-gray-200 whitespace-pre-wrap font-mono leading-relaxed">
          {file.preview || 'No preview available'}
        </pre>
      </div>
    </div>
  </div>
);

const initialWelcomeMessage: Message = {
  id: 'welcome',
  type: 'assistant',
  content: 'Hello! Upload a PDF, paste text, or share a URL, then ask me anything about it.',
  timestamp: new Date()
};

/*********** MAIN COMPONENT ***********/
export default function ContextualAIChatUI() {
  const [user, loading] = useAuthState(auth);
  const router = useRouter(); // Initialize the router
  const [messages, setMessages] = useState<Message[]>([initialWelcomeMessage]);
  const [inputMessage, setInputMessage] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showSheet, setShowSheet] = useState(false);
  const [showUrlModal, setShowUrlModal] = useState(false);
  const [url, setUrl] = useState('');
  const [showTextModal, setShowTextModal] = useState(false);
  const [textContent, setTextContent] = useState('');
  const [showPreview, setShowPreview] = useState<UploadedFile | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const desktopTextareaRef = useRef<HTMLTextAreaElement>(null);
  const mobileTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const refs = [desktopTextareaRef, mobileTextareaRef];
    refs.forEach(ref => {
      if (ref.current) {
        ref.current.style.height = 'auto';
        ref.current.style.height = `${Math.min(ref.current.scrollHeight, 120)}px`;
      }
    });
  }, [inputMessage]);

  const checkAuth = (): boolean => {
    if (!user) {
      router.push('/signup'); // Redirect to sign-in page
      return false;
    }
    return true;
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setMessages([initialWelcomeMessage]);
      setUploadedFiles([]);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const isValidUrl = (u: string) => {
    try { new URL(u); return true; } catch { return false; }
  };

  const removeFile = async (id: string) => {
    if (!checkAuth()) return;

    const fileToRemove = uploadedFiles.find(f => f.id === id);

    if (fileToRemove?.collectionId) {
      try {
        await ragAPI.deleteCollection(fileToRemove.collectionId);
      } catch (error) {
        console.error('Error deleting collection:', error);
      }
    }

    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const fileIcon = (type: UploadedFile['type']) => {
    switch (type) {
      case 'pdf':
        return <FileText className="w-4 h-4 text-red-400" />;
      case 'text':
        return <Type className="w-4 h-4 text-blue-400" />;
      case 'url':
        return <Globe className="w-4 h-4 text-green-400" />;
    }
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!checkAuth()) return;
    if (!files) return;

    Array.from(files).forEach(async (file) => {
      if (file.type !== 'application/pdf') {
        alert('Only PDF files are supported');
        return;
      }

      if (file.size > MAX_PDF_SIZE) {
        alert(`File size must be less than ${MAX_PDF_SIZE / (1024 * 1024)}MB`);
        return;
      }

      const id = crypto.randomUUID();
      const newFile: UploadedFile = {
        id,
        name: file.name,
        type: 'pdf',
        size: file.size,
        status: 'uploading',
        uploadedAt: new Date()
      };

      setUploadedFiles((p) => [...p, newFile]);

      try {
        const formData = new FormData();
        formData.append('type', 'pdf');
        formData.append('file', file);

        const response = await ragAPI.uploadDocument(formData);

        if (response.success) {
          setUploadedFiles((p) =>
            p.map((f) =>
              f.id === id ? {
                ...f,
                status: 'success',
                collectionId: response.collectionId,
                preview: `PDF processed successfully. ${response.documentCount} chunks created.`
              } : f
            )
          );
        } else {
          throw new Error(response.message || 'Upload failed');
        }
      } catch (error) {
        setUploadedFiles((p) =>
          p.map((f) =>
            f.id === id ? {
              ...f,
              status: 'error',
              error: error instanceof Error ? error.message : 'Upload failed'
            } : f
          )
        );
      }
    });
    setShowSheet(false);
  };

  const handleTextUpload = async () => {
    if (!checkAuth()) return;
    if (!textContent.trim()) return;

    const id = crypto.randomUUID();
    const name = `Text: ${textContent.slice(0, 30)}${textContent.length > 30 ? '…' : ''}`;
    const newFile: UploadedFile = {
      id,
      name,
      type: 'text',
      status: 'uploading',
      preview: textContent.slice(0, PREVIEW_LENGTH) + (textContent.length > PREVIEW_LENGTH ? '...' : ''),
      uploadedAt: new Date()
    };

    setUploadedFiles((p) => [...p, newFile]);

    try {
      const formData = new FormData();
      formData.append('type', 'text');
      formData.append('text', textContent);

      const response = await ragAPI.uploadDocument(formData);

      if (response.success) {
        setUploadedFiles((p) =>
          p.map((f) =>
            f.id === id ? {
              ...f,
              status: 'success',
              collectionId: response.collectionId
            } : f
          )
        );
      } else {
        throw new Error(response.message || 'Upload failed');
      }
    } catch (error) {
      setUploadedFiles((p) =>
        p.map((f) =>
          f.id === id ? {
            ...f,
            status: 'error',
            error: error instanceof Error ? error.message : 'Upload failed'
          } : f
        )
      );
    }

    setTextContent('');
    setShowTextModal(false);
    setShowSheet(false);
  };

  const handleUrlUpload = async () => {
    if (!checkAuth()) return;
    if (!isValidUrl(url)) return;

    const id = crypto.randomUUID();
    const newFile: UploadedFile = {
      id,
      name: url,
      type: 'url',
      status: 'uploading',
      url,
      uploadedAt: new Date()
    };

    setUploadedFiles((p) => [...p, newFile]);

    try {
      const formData = new FormData();
      formData.append('type', 'url');
      formData.append('url', url);

      const response = await ragAPI.uploadDocument(formData);

      if (response.success) {
        setUploadedFiles((p) =>
          p.map((f) =>
            f.id === id ? {
              ...f,
              status: 'success',
              collectionId: response.collectionId,
              preview: `Website content processed. ${response.documentCount} chunks created.`
            } : f
          )
        );
      } else {
        throw new Error(response.message || 'Upload failed');
      }
    } catch (error) {
      setUploadedFiles((p) =>
        p.map((f) =>
          f.id === id ? {
            ...f,
            status: 'error',
            error: error instanceof Error ? error.message : 'Upload failed'
          } : f
        )
      );
    }

    setUrl('');
    setShowUrlModal(false);
    setShowSheet(false);
  };

  const sendMessage = async () => {
    if (!checkAuth()) return;
    if (!inputMessage.trim()) return;

    const successfulFiles = uploadedFiles.filter((f) => f.status === 'success');

    const userMsg: Message = {
      id: crypto.randomUUID(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date(),
      attachments: successfulFiles.length ? successfulFiles : undefined,
      userId: user!.uid,
    };

    setMessages(prev => [...prev, userMsg]);

    const currentInput = inputMessage;
    setInputMessage('');
    setIsTyping(true);

    if (successfulFiles.length > 0) {
      try {
        const collectionId = successfulFiles[0].collectionId!;

        const conversationHistory = messages.slice(-10).map(msg => ({
          role: msg.type === 'user' ? 'user' : 'assistant',
          content: msg.content
        }));

        conversationHistory.push({ role: 'user', content: currentInput });

        const response = await ragAPI.chat({
          message: currentInput,
          collectionId,
          conversationHistory
        });

        if (response.success) {
          const assistantMsg: Message = {
            id: crypto.randomUUID(),
            type: 'assistant',
            content: response.response,
            timestamp: new Date(),
            sources: response.sources,
            userId: 'assistant-id',
          };
          setMessages(prev => [...prev, assistantMsg]);
        } else {
          throw new Error(response.error || 'Chat failed');
        }
      } catch (error) {
        const errorMsg: Message = {
          id: crypto.randomUUID(),
          type: 'assistant',
          content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          timestamp: new Date(),
          userId: 'assistant-id',
        };
        setMessages(prev => [...prev, errorMsg]);
      }
    } else {
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        type: 'assistant',
        content: 'Please upload a document (PDF, text, or URL) first so I can help answer questions about it.',
        timestamp: new Date(),
        userId: 'assistant-id',
      };
      setMessages(prev => [...prev, assistantMsg]);
    }

    setIsTyping(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl mx-auto mb-4 flex items-center justify-center animate-pulse">
            <Loader2 className="w-8 h-8 animate-spin text-white" />
          </div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
      {/* ===== DESKTOP WRAPPER ===== */}
      <div className="hidden md:flex w-full">
        <aside className="w-1/3 bg-gradient-to-b from-black/30 to-black/20 backdrop-blur-xl border-r border-white/10 flex flex-col">
          <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between backdrop-blur-sm">
            <div>
              <h2 className="text-xl font-bold text-white">Data Sources</h2>
              <p className="text-sm text-gray-400 mt-1">Upload and manage your documents</p>
            </div>
            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm text-gray-300 font-medium">
                    {user.email || 'Anonymous'}
                  </p>
                  <p className="text-xs text-gray-500">Signed in</p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-200"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => router.push('/signup')}
                className="flex items-center gap-2 px-4 py-2 text-sm text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 rounded-xl border border-blue-400/20 transition-all duration-200"
              >
                <LogIn className="w-4 h-4" />
                Sign In
              </button>
            )}
          </div>

          <div className="flex-1 p-6 space-y-4 overflow-y-auto">
            <button
              onClick={() => checkAuth() && fileInputRef.current?.click()}
              className="w-full group flex items-center gap-4 p-5 bg-gradient-to-r from-red-500/10 to-red-600/10 border border-red-400/20 rounded-xl hover:from-red-500/20 hover:to-red-600/20 hover:border-red-400/40 transition-all duration-300 text-left hover:scale-[1.02] transform"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <Upload className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-white text-lg font-semibold block">Upload PDF</span>
                <span className="text-sm text-gray-400">Max 5MB • Drag & drop supported</span>
              </div>
            </button>

            <button
              onClick={() => checkAuth() && setShowTextModal(true)}
              className="w-full group flex items-center gap-4 p-5 bg-gradient-to-r from-blue-500/10 to-blue-600/10 border border-blue-400/20 rounded-xl hover:from-blue-500/20 hover:to-blue-600/20 hover:border-blue-400/40 transition-all duration-300 text-left hover:scale-[1.02] transform"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <Type className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-white text-lg font-semibold">Paste Text</span>
                <span className="text-sm text-gray-400 block">Add custom content directly</span>
              </div>
            </button>

            <button
              onClick={() => checkAuth() && setShowUrlModal(true)}
              className="w-full group flex items-center gap-4 p-5 bg-gradient-to-r from-green-500/10 to-green-600/10 border border-green-400/20 rounded-xl hover:from-green-500/20 hover:to-green-600/20 hover:border-green-400/40 transition-all duration-300 text-left hover:scale-[1.02] transform"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-white text-lg font-semibold">Add Website</span>
                <span className="text-sm text-gray-400 block">Extract content from URLs</span>
              </div>
            </button>

            {uploadedFiles.length > 0 && (
              <div className="mt-8 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Active Sources</h3>
                  <span className="text-xs text-gray-400 bg-white/10 px-2 py-1 rounded-full">
                    {uploadedFiles.filter(f => f.status === 'success').length} ready
                  </span>
                </div>
                {uploadedFiles.map((f) => (
                  <div key={f.id} className="group flex items-center gap-3 p-4 bg-gradient-to-r from-white/5 to-white/10 rounded-xl border border-white/10 hover:border-white/20 hover:from-white/10 hover:to-white/15 transition-all duration-200">
                    <div className="w-10 h-10 bg-gradient-to-r from-gray-600/50 to-gray-700/50 rounded-lg flex items-center justify-center">
                      {fileIcon(f.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium text-white block truncate">{f.name}</span>
                      <div className="flex items-center gap-2 mt-1">
                        {f.size && <span className="text-xs text-gray-400">{formatBytes(f.size)}</span>}
                        {f.uploadedAt && (
                          <span className="text-xs text-gray-500">
                            {f.uploadedAt.toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {f.status === 'uploading' && (
                        <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                          <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                        </div>
                      )}
                      {f.status === 'success' && (
                        <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        </div>
                      )}
                      {f.status === 'error' && (
                        <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                          <AlertCircle className="w-4 h-4 text-red-400" />
                        </div>
                      )}
                      {f.preview && f.status === 'success' && (
                        <button
                          onClick={() => setShowPreview(f)}
                          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-400 hover:text-white transition-all duration-200"
                          title="Preview"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => removeFile(f.id)}
                        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-red-500/20 flex items-center justify-center text-gray-400 hover:text-red-400 transition-all duration-200"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        <main className="flex-1 flex flex-col">
          <div className="px-6 py-5 border-b border-white/10 bg-gradient-to-r from-black/30 to-black/20 backdrop-blur-xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  Contextual AI Chat
                </h1>
                <p className="text-sm text-gray-400 mt-1">Ask intelligent questions about your documents</p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex gap-4 ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'} animate-in slide-in-from-bottom-4 duration-300`}>
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg ${msg.type === 'user' 
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600' 
                    : 'bg-gradient-to-r from-gray-700 to-gray-800 border border-white/10'
                  }`}
                >
                  {msg.type === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-gray-300" />}
                </div>

                <div className={`flex-1 max-w-4xl ${msg.type === 'user' ? 'text-right' : 'text-left'}`}>
                  <div
                    className={`inline-block px-6 py-4 rounded-2xl shadow-lg ${msg.type === 'user'
                        ? 'bg-gradient-to-r from-blue-600/30 to-blue-500/30 backdrop-blur-sm border border-blue-400/30 text-white'
                        : 'bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-sm border border-white/10 text-gray-100'
                      }`}
                  >
                    <div className="prose prose-invert prose-sm max-w-none text-left">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code({ node, inline, className, children, ...props }: any) {
                            const match = /language-(\w+)/.exec(className || '');
                            return !inline && match ? (
                              <SyntaxHighlighter
                                style={vscDarkPlus}
                                language={match[1]}
                                PreTag="div"
                              >
                                {String(children).replace(/\n$/, '')}
                              </SyntaxHighlighter>
                            ) : (
                              <code className={className} {...props}>
                                {children}
                              </code>
                            );
                          },
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>

                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-white/20 space-y-2">
                        {msg.attachments.map((f) => (
                          <div key={f.id} className="flex items-center gap-3 text-sm bg-white/10 rounded-lg p-3">
                            <div className="w-8 h-8 bg-gradient-to-r from-gray-600/50 to-gray-700/50 rounded-lg flex items-center justify-center">
                              {fileIcon(f.type)}
                            </div>
                            <span className="truncate font-medium">{f.name}</span>
                            {f.size && <span className="text-xs bg-white/20 px-2 py-1 rounded-full">({formatBytes(f.size)})</span>}
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-white/20">
                        <p className="text-xs text-gray-400 mb-3 font-semibold uppercase tracking-wide">Referenced Sources:</p>
                        {msg.sources.slice(0, 3).map((source, idx) => (
                          <div key={idx} className="text-xs bg-gradient-to-r from-white/5 to-white/10 rounded-xl p-4 mb-2 border border-white/10">
                            <p className="text-gray-200 leading-relaxed mb-2">{source.content}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-gray-500">Relevance Score</span>
                              <span className="bg-blue-500/20 text-blue-300 px-2 py-1 rounded-full font-mono">{source.score.toFixed(3)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-2 flex items-center gap-2">
                    <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {msg.type === 'assistant' && <span className="w-1 h-1 bg-gray-500 rounded-full"></span>}
                    {msg.type === 'assistant' && <span>AI Response</span>}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-4 animate-in slide-in-from-bottom-4 duration-300">
                <div className="flex-shrink-0 w-10 h-10 rounded-2xl bg-gradient-to-r from-gray-700 to-gray-800 border border-white/10 flex items-center justify-center shadow-lg">
                  <Bot className="w-5 h-5 text-gray-300" />
                </div>
                <div className="bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-6 py-4 flex items-center gap-3 text-gray-200 shadow-lg">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                  <span>AI is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="bg-gradient-to-r from-black/30 to-black/20 backdrop-blur-xl border-t border-white/10 px-6 py-4">
            <div className="flex items-end gap-4">
              <div className="flex-1 relative">
                <textarea
                  ref={desktopTextareaRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Type your message here..."
                  className="w-full px-6 py-4 bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-sm border border-white/20 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400/50 text-white placeholder-gray-400 transition-all duration-200"
                  rows={1}
                  style={{ minHeight: 56, maxHeight: 120 }}
                />
              </div>
              <button
                onClick={sendMessage}
                disabled={!inputMessage.trim()}
                className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl text-white hover:from-blue-600 hover:to-blue-700 transition-all duration-200 disabled:opacity-50 disabled:bg-gradient-to-r disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:scale-105 transform"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* ===== MOBILE MARKUP ===== */}
      <div className="md:hidden h-full w-full flex flex-col">
        <header className="flex items-center gap-3 px-4 py-4 border-b border-white/10 bg-gradient-to-r from-black/40 to-black/30 backdrop-blur-xl">
          <button 
            onClick={() => setShowSheet((s) => !s)} 
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors duration-200"
          >
            <Menu className="w-5 h-5 text-gray-300" />
          </button>
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              Contextual AI
            </h1>
            <p className="text-xs text-gray-400">Chat with your docs</p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.type === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-200`}>
              {msg.type === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-r from-gray-700 to-gray-800 border border-white/10 flex-shrink-0 flex items-center justify-center shadow-md">
                  <Bot className="w-4 h-4 text-gray-300" />
                </div>
              )}
              <div className={`max-w-[80%] ${msg.type === 'user' ? 'text-right' : 'text-left'}`}>
                <div
                  className={`inline-block px-4 py-3 rounded-2xl text-sm shadow-lg ${msg.type === 'user'
                      ? 'bg-gradient-to-r from-blue-600/30 to-blue-500/30 backdrop-blur-sm border border-blue-400/30 text-white'
                      : 'bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-sm border border-white/10 text-gray-100'
                    }`}
                >
                  <div className="prose prose-invert prose-sm max-w-none text-left">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        code({ node, inline, className, children, ...props }: any) {
                          const match = /language-(\w+)/.exec(className || '');
                          return !inline && match ? (
                            <SyntaxHighlighter
                              style={vscDarkPlus}
                              language={match[1]}
                              PreTag="div"
                            >
                              {String(children).replace(/\n$/, '')}
                            </SyntaxHighlighter>
                          ) : (
                            <code className={className} {...props}>
                              {children}
                            </code>
                          );
                        },
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/20 space-y-2">
                      {msg.attachments.map((f) => (
                        <div key={f.id} className="flex items-center gap-2 text-xs bg-white/10 rounded-lg p-2">
                          {fileIcon(f.type)}
                          <span className="truncate font-medium">{f.name}</span>
                          {f.size && <span className="bg-white/20 px-2 py-1 rounded-full">({formatBytes(f.size)})</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/20">
                      <p className="text-xs text-gray-400 mb-2 font-semibold">Sources:</p>
                      {msg.sources.slice(0, 2).map((source, idx) => (
                        <div key={idx} className="text-xs bg-gradient-to-r from-white/5 to-white/10 rounded-lg p-3 mb-2 border border-white/10">
                          <p className="text-gray-200 leading-relaxed">{source.content.slice(0, 80)}...</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              {msg.type === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 flex-shrink-0 flex items-center justify-center shadow-md">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3 animate-in slide-in-from-bottom-2 duration-200">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-r from-gray-700 to-gray-800 border border-white/10 flex-shrink-0 flex items-center justify-center shadow-md">
                <Bot className="w-4 h-4 text-gray-300" />
              </div>
              <div className="bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-4 py-3 text-sm text-gray-300 flex items-center gap-2 shadow-lg">
                <div className="flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse"></div>
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                </div>
                <span>AI is thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="bg-gradient-to-r from-black/40 to-black/30 backdrop-blur-xl border-t border-white/10 px-3 py-3">
          {uploadedFiles.filter((f) => f.status === 'success').length > 0 && (
            <div className="text-xs text-gray-400 mb-2 px-3 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span>{uploadedFiles.filter((f) => f.status === 'success').length} source(s) ready</span>
            </div>
          )}
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={mobileTextareaRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Ask a question…"
                rows={1}
                className="w-full px-4 py-3 bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-sm border border-white/20 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400/50 text-white placeholder-gray-400 transition-all duration-200"
                style={{ minHeight: 48, maxHeight: 120 }}
              />
            </div>
            <button
              onClick={sendMessage}
              disabled={!inputMessage.trim()}
              className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl text-white disabled:opacity-50 disabled:bg-gradient-to-r disabled:from-gray-600 disabled:to-gray-700 shadow-lg hover:shadow-xl hover:scale-105 transform transition-all duration-200"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-20 transition-opacity md:hidden ${showSheet ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          onClick={() => setShowSheet(false)}
        />
        <aside
          className={`fixed top-0 left-0 h-full w-4/5 max-w-sm bg-gradient-to-br from-slate-900/95 to-slate-800/95 backdrop-blur-xl border-r border-white/20 z-30 transition-transform md:hidden shadow-2xl ${showSheet ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
          <div className="flex items-center justify-between p-5 border-b border-white/20">
            <div>
              <h2 className="text-lg font-bold text-white">Sources</h2>
              <p className="text-sm text-gray-400">Manage your documents</p>
            </div>
            <button 
              onClick={() => setShowSheet(false)}
              className="p-2 rounded-xl hover:bg-white/10 transition-colors duration-200"
            >
              <X className="w-5 h-5 text-gray-300 hover:text-white transition-colors" />
            </button>
          </div>

          <div className="flex flex-col h-[calc(100%-80px)] p-4">
            <div className="space-y-3">
              <button
                onClick={() => checkAuth() && fileInputRef.current?.click()}
                className="w-full group flex items-center gap-3 p-4 bg-gradient-to-r from-red-500/10 to-red-600/10 border border-red-400/20 rounded-xl text-left hover:from-red-500/20 hover:to-red-600/20 hover:border-red-400/40 transition-all duration-200"
              >
                <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-red-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                  <Upload className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="text-white block font-semibold">Upload PDF</span>
                  <span className="text-xs text-gray-400">Max 5MB</span>
                </div>
              </button>
              <button
                onClick={() => checkAuth() && setShowTextModal(true)}
                className="w-full group flex items-center gap-3 p-4 bg-gradient-to-r from-blue-500/10 to-blue-600/10 border border-blue-400/20 rounded-xl text-left hover:from-blue-500/20 hover:to-blue-600/20 hover:border-blue-400/40 transition-all duration-200"
              >
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                  <Type className="w-5 h-5 text-white" />
                </div>
                <span className="text-white font-semibold">Paste text</span>
              </button>
              <button
                onClick={() => checkAuth() && setShowUrlModal(true)}
                className="w-full group flex items-center gap-3 p-4 bg-gradient-to-r from-green-500/10 to-green-600/10 border border-green-400/20 rounded-xl text-left hover:from-green-500/20 hover:to-green-600/20 hover:border-green-400/40 transition-all duration-200"
              >
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <span className="text-white font-semibold">Add website</span>
              </button>
            </div>

            <div className="flex-1 mt-6 space-y-3 overflow-y-auto">
              {uploadedFiles.length > 0 && (
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Files</h3>
                  <span className="text-xs text-gray-400 bg-white/10 px-2 py-1 rounded-full">
                    {uploadedFiles.filter(f => f.status === 'success').length} ready
                  </span>
                </div>
              )}
              {uploadedFiles.map((f) => (
                <div key={f.id} className="flex items-center gap-3 p-3 bg-gradient-to-r from-white/5 to-white/10 rounded-xl border border-white/10">
                  <div className="w-8 h-8 bg-gradient-to-r from-gray-600/50 to-gray-700/50 rounded-lg flex items-center justify-center">
                    {fileIcon(f.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="block truncate text-sm text-white font-medium">{f.name}</span>
                    {f.size && <span className="text-xs text-gray-400">{formatBytes(f.size)}</span>}
                  </div>
                  <div className="flex items-center gap-1">
                    {f.status === 'uploading' && (
                      <div className="w-6 h-6 rounded-lg bg-blue-500/20 flex items-center justify-center">
                        <Loader2 className="w-3 h-3 animate-spin text-blue-400" />
                      </div>
                    )}
                    {f.status === 'success' && (
                      <div className="w-6 h-6 rounded-lg bg-green-500/20 flex items-center justify-center">
                        <CheckCircle className="w-3 h-3 text-green-400" />
                      </div>
                    )}
                    {f.status === 'error' && (
                      <div className="w-6 h-6 rounded-lg bg-red-500/20 flex items-center justify-center">
                        <AlertCircle className="w-3 h-3 text-red-400" />
                      </div>
                    )}
                    {f.preview && f.status === 'success' && (
                      <button
                        onClick={() => setShowPreview(f)}
                        className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-400 hover:text-white transition-all duration-200"
                      >
                        <Eye className="w-3 h-3" />
                      </button>
                    )}
                    <button 
                      onClick={() => removeFile(f.id)}
                      className="w-6 h-6 rounded-lg bg-white/10 hover:bg-red-500/20 flex items-center justify-center text-gray-400 hover:text-red-400 transition-all duration-200"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {showTextModal && (
        <Modal title="Add Text Content" onClose={() => setShowTextModal(false)}>
          <textarea
            autoFocus
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            className="w-full h-40 p-4 bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400/50 transition-all duration-200"
            placeholder="Paste or type your text content here..."
          />
          <div className="flex justify-end gap-3 mt-4">
            <button 
              onClick={() => setShowTextModal(false)} 
              className="px-4 py-2 text-sm text-gray-400 hover:text-gray-200 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleTextUpload}
              disabled={!textContent.trim()}
              className="px-6 py-2 text-sm bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl disabled:opacity-50 disabled:bg-gradient-to-r disabled:from-gray-600 disabled:to-gray-700 hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg"
            >
              Add Content
            </button>
          </div>
        </Modal>
      )}

      {showUrlModal && (
        <Modal title="Add Website" onClose={() => setShowUrlModal(false)}>
          <input
            autoFocus
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && isValidUrl(url) && handleUrlUpload()}
            placeholder="https://example.com"
            className="w-full px-4 py-3 bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400/50 transition-all duration-200"
          />
          <div className="flex justify-end gap-3 mt-4">
            <button 
              onClick={() => setShowUrlModal(false)} 
              className="px-4 py-2 text-sm text-gray-400 hover:text-gray-200 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleUrlUpload}
              disabled={!isValidUrl(url)}
              className="px-6 py-2 text-sm bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl disabled:opacity-50 disabled:bg-gradient-to-r disabled:from-gray-600 disabled:to-gray-700 hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg"
            >
              Add Website
            </button>
          </div>
        </Modal>
      )}

      {showPreview && (
        <PreviewModal file={showPreview} onClose={() => setShowPreview(null)} />
      )}

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="application/pdf"
        onChange={(e) => handleFileUpload(e.target.files)}
        className="hidden"
      />
    </div>
  );
}