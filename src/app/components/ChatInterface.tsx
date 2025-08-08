'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Phone, Video, MoreVertical, Search, ArrowLeft, X, ChevronUp, ChevronDown, Plus, Upload, Users, Check } from 'lucide-react';
import { ChatRoom, Message, Attachment, User} from '@/app/types/chat';
import sampleChatData from '@/app/data/sampleData';

const ChatInterface: React.FC = () => {
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>(sampleChatData);
  const [activeRoomId, setActiveRoomId] = useState<number>(sampleChatData[0]?.room.id);
  const [newMessage, setNewMessage] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<File[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Message search states
  const [showMessageSearch, setShowMessageSearch] = useState(false);
  const [messageSearchQuery, setMessageSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Message[]>([]);
  const [currentSearchIndex, setCurrentSearchIndex] = useState(-1);
  const [highlightedMessageId, setHighlightedMessageId] = useState<number | null>(null);
  const messageSearchInputRef = useRef<HTMLInputElement>(null);
  
  // Participants modal state
  const [showParticipants, setShowParticipants] = useState(false);

  const currentUser = "admin@mail.com"; // Mock current user
  const activeRoom = chatRooms.find(room => room.room.id === activeRoomId);

  // Available users for creating new chats
const availableUsers: User[] = [
  {
    id: "agent@mail.com",
    name: "Agent Smith",
    email: "agent@mail.com",
    avatar_url: "https://picsum.photos/id/2/40/40",
    role: "agent"
  },
  {
    id: "customer@mail.com",
    name: "John Customer",
    email: "customer@mail.com",
    avatar_url: "https://picsum.photos/id/3/40/40",
    role: "member"
  },
  {
    id: "support@mail.com",
    name: "Support Agent",
    email: "support@mail.com",
    avatar_url: "https://picsum.photos/id/7/40/40",
    role: "agent"
  },
  {
    id: "user@mail.com",
    name: "Jane User",
    email: "user@mail.com",
    avatar_url: "https://picsum.photos/id/8/40/40",
    role: "member"
  },
  {
    id: "developer@mail.com",
    name: "Dev Team",
    email: "developer@mail.com",
    avatar_url: "https://picsum.photos/id/15/40/40",
    role: "member"
  },
  {
    id: "manager@mail.com",
    name: "Project Manager",
    email: "manager@mail.com",
    avatar_url: "https://picsum.photos/id/16/40/40",
    role: "admin"
  }
];

  // Create group/chat states
const [showCreateChat, setShowCreateChat] = useState(false);
const [createChatStep, setCreateChatStep] = useState<'participants' | 'details'>('participants');
const [selectedParticipants, setSelectedParticipants] = useState<User[]>([]);
const [groupName, setGroupName] = useState('');
const [groupImage, setGroupImage] = useState<File | null>(null);
const [groupImagePreview, setGroupImagePreview] = useState<string>('');
const groupImageInputRef = useRef<HTMLInputElement>(null);
const [participantSearchQuery, setParticipantSearchQuery] = useState('');

const handleCreateChatToggle = () => {
  setShowCreateChat(!showCreateChat);
  if (!showCreateChat) {
    // Reset form
    setCreateChatStep('participants');
    setSelectedParticipants([]);
    setGroupName('');
    setGroupImage(null);
    setGroupImagePreview('');
    setParticipantSearchQuery('');
  }
};

const handleParticipantToggle = (user: User) => {
  setSelectedParticipants(prev => {
    const isSelected = prev.some(p => p.id === user.id);
    if (isSelected) {
      return prev.filter(p => p.id !== user.id);
    } else {
      return [...prev, user];
    }
  });
};

const handleGroupImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];
  if (file && file.type.startsWith('image/')) {
    setGroupImage(file);
    const previewUrl = URL.createObjectURL(file);
    setGroupImagePreview(previewUrl);
  }
};

const removeGroupImage = () => {
  if (groupImagePreview) {
    URL.revokeObjectURL(groupImagePreview);
  }
  setGroupImage(null);
  setGroupImagePreview('');
  if (groupImageInputRef.current) {
    groupImageInputRef.current.value = '';
  }
};

const handleCreateChat = () => {
  if (selectedParticipants.length === 0) return;

  const currentUserData = availableUsers.find(u => u.id === currentUser) || {
    id: currentUser,
    name: "Admin",
    email: currentUser,
    avatar_url: "https://picsum.photos/id/1/40/40",
    role: "admin" as const
  };

  let roomName = '';
  let roomImage = '';
  let roomType: 'single' | 'group' = 'single';

  if (selectedParticipants.length === 1) {
    // Single chat
    const otherParticipant = selectedParticipants[0];
    roomName = otherParticipant.name;
    roomImage = otherParticipant.avatar_url;
    roomType = 'single';
  } else {
    // Group chat
    roomName = groupName || `Group with ${selectedParticipants.map(p => p.name).join(', ')}`;
    roomImage = groupImagePreview || 'https://picsum.photos/id/237/200/300';
    roomType = 'group';
  }

  const newRoomId = Math.max(...chatRooms.map(r => r.room.id)) + 1;

  const newChatRoom: ChatRoom = {
    room: {
      id: newRoomId,
      name: roomName,
      type: roomType,
      image_url: roomImage,
      created_at: new Date().toISOString()
    },
    participants: [currentUserData, ...selectedParticipants],
    messages: []
  };

  setChatRooms(prev => [newChatRoom, ...prev]);
  setActiveRoomId(newRoomId);
  handleCreateChatToggle();
  
  if (isMobile) {
    setShowSidebar(false);
  }
};

const proceedToDetails = () => {
  if (selectedParticipants.length === 1) {
    // Skip details step for single chat
    handleCreateChat();
  } else {
    setCreateChatStep('details');
  }
};

const filteredAvailableUsers = availableUsers.filter(user => 
  user.id !== currentUser &&
  (user.name.toLowerCase().includes(participantSearchQuery.toLowerCase()) ||
   user.email.toLowerCase().includes(participantSearchQuery.toLowerCase()))
);

  // Handle mobile responsiveness
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768) {
        setShowSidebar(false);
      } else {
        setShowSidebar(true);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Auto scroll to bottom (but not when searching)
  useEffect(() => {
    if (!showMessageSearch && highlightedMessageId === null) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeRoom?.messages, showMessageSearch, highlightedMessageId]);

  // Focus search input when search is opened
  useEffect(() => {
    if (showMessageSearch && messageSearchInputRef.current) {
      messageSearchInputRef.current.focus();
    }
  }, [showMessageSearch]);

  // Handle message search
  useEffect(() => {
    if (!messageSearchQuery.trim() || !activeRoom) {
      setSearchResults([]);
      setCurrentSearchIndex(-1);
      setHighlightedMessageId(null);
      return;
    }

    const results = activeRoom.messages.filter(message =>
      message.message.toLowerCase().includes(messageSearchQuery.toLowerCase())
    );
    
    setSearchResults(results);
    setCurrentSearchIndex(results.length > 0 ? 0 : -1);
    
    if (results.length > 0) {
      setHighlightedMessageId(results[0].id);
      scrollToMessage(results[0].id);
    } else {
      setHighlightedMessageId(null);
    }
  }, [messageSearchQuery, activeRoom]);

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const filteredChatRooms = chatRooms.filter(room =>
    room.room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleMessageSearchToggle = () => {
    setShowMessageSearch(!showMessageSearch);
    if (!showMessageSearch) {
      setMessageSearchQuery('');
      setSearchResults([]);
      setCurrentSearchIndex(-1);
      setHighlightedMessageId(null);
    }
  };

  const handleParticipantsToggle = () => {
    setShowParticipants(!showParticipants);
  };

  const getRoleDisplay = (role: 'admin' | 'agent' | 'member') => {
    switch (role) {
      case 'admin':
        return { text: 'Admin', color: 'bg-red-100 text-red-800' };
      case 'agent':
        return { text: 'Agent', color: 'bg-blue-100 text-blue-800' };
      case 'member':
        return { text: 'Member', color: 'bg-gray-100 text-gray-800' };
      default:
        return { text: 'Member', color: 'bg-gray-100 text-gray-800' };
    }
  };

  const handleMessageSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageSearchQuery(e.target.value);
  };

  const scrollToMessage = (messageId: number) => {
    const messageElement = document.getElementById(`message-${messageId}`);
    if (messageElement) {
      messageElement.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
      });
    }
  };

  const navigateSearchResults = (direction: 'next' | 'prev') => {
    if (searchResults.length === 0) return;

    let newIndex;
    if (direction === 'next') {
      newIndex = currentSearchIndex >= searchResults.length - 1 ? 0 : currentSearchIndex + 1;
    } else {
      newIndex = currentSearchIndex <= 0 ? searchResults.length - 1 : currentSearchIndex - 1;
    }

    setCurrentSearchIndex(newIndex);
    const targetMessage = searchResults[newIndex];
    setHighlightedMessageId(targetMessage.id);
    scrollToMessage(targetMessage.id);
  };

  const highlightSearchText = (text: string, searchTerm: string) => {
    if (!searchTerm.trim()) return text;

    const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-300 text-black rounded px-1">
          {part}
        </mark>
      ) : part
    );
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ['B', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileType = (file: File): 'image' | 'video' | 'pdf' => {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    if (file.type === 'application/pdf') return 'pdf';
    return 'pdf'; // Default fallback
  };

  const createFileURL = (file: File): string => {
    return URL.createObjectURL(file);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter(file => {
      const validTypes = ['image/', 'video/', 'application/pdf'];
      return validTypes.some(type => file.type.startsWith(type));
    });
    
    if (validFiles.length !== files.length) {
      alert('Some files were not added. Only images, videos, and PDFs are supported.');
    }
    
    setPendingAttachments(prev => [...prev, ...validFiles]);
    
    // Reset the input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removePendingAttachment = (index: number) => {
    setPendingAttachments(prev => {
      const file = prev[index];
      if (file) {
        URL.revokeObjectURL(createFileURL(file));
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() && pendingAttachments.length === 0) return;
    if (!activeRoom) return;

    // Create attachments from pending files
    const attachments: Attachment[] = pendingAttachments.map((file, index) => ({
      id: Date.now() + index, // Simple ID generation
      type: getFileType(file),
      url: createFileURL(file),
      thumbnail_url: file.type.startsWith('image/') ? createFileURL(file) : undefined,
      filename: file.name,
      size: file.size
    }));

    // Create new message
    const newMsg: Message = {
      id: Date.now(), // Simple ID generation
      sender_id: currentUser,
      message: newMessage.trim(),
      type: attachments.length > 0 ? attachments[0].type : 'text',
      created_at: new Date().toISOString(),
      attachments: attachments
    };

    // Update chat rooms state
    setChatRooms(prevRooms => {
      return prevRooms.map(chatRoom => {
        if (chatRoom.room.id === activeRoomId) {
          return {
            ...chatRoom,
            messages: [...chatRoom.messages, newMsg]
          };
        }
        return chatRoom;
      });
    });

    // Clear input and attachments
    setNewMessage('');
    setPendingAttachments([]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleMessageSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        navigateSearchResults('prev');
      } else {
        navigateSearchResults('next');
      }
    }
    if (e.key === 'Escape') {
      handleMessageSearchToggle();
    }
  };

  const getSenderInfo = (senderId: string) => {
    return activeRoom?.participants.find(p => p.id === senderId);
  };

  const renderAttachment = (attachment: Attachment) => {
    switch (attachment.type) {
      case 'image':
        return (
          <div className="mt-2" key={attachment.id}>
            <img
              src={attachment.url}
              alt={attachment.filename}
              className="max-w-full h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => window.open(attachment.url, '_blank')}
            />
          </div>
        );
      case 'video':
        return (
          <div className="mt-2" key={attachment.id}>
            <video
              controls
              className="max-w full h-auto rounded-lg"
              poster={attachment.thumbnail_url}
            >
              <source src={attachment.url} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        );
      case 'pdf':
        return (
          <div 
            className="mt-2 p-3 bg-gray-100 rounded-lg max-w-xs cursor-pointer hover:bg-gray-200 transition-colors"
            onClick={() => window.open(attachment.url, '_blank')}
            key={attachment.id}
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-500 rounded flex items-center justify-center text-white font-bold text-xs">
                PDF
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {attachment.filename}
                </p>
                <p className="text-xs text-gray-500">
                  {formatFileSize(attachment.size)}
                </p>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const renderPendingAttachment = (file: File, index: number) => {
    const fileType = getFileType(file);
    const fileURL = createFileURL(file);

    return (
      <div key={index} className="relative inline-block mr-2 mb-2">
        {fileType === 'image' && (
          <div className="relative">
            <img
              src={fileURL}
              alt={file.name}
              className="w-16 h-16 object-cover rounded-lg"
            />
            <button
              onClick={() => removePendingAttachment(index)}
              className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
        {fileType === 'video' && (
          <div className="relative">
            <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
              <Video className="w-6 h-6 text-gray-500" />
            </div>
            <button
              onClick={() => removePendingAttachment(index)}
              className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
        {fileType === 'pdf' && (
          <div className="relative">
            <div className="w-16 h-16 bg-red-100 rounded-lg flex items-center justify-center">
              <span className="text-red-600 text-xs font-bold">PDF</span>
            </div>
            <button
              onClick={() => removePendingAttachment(index)}
              className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
        <p className="text-xs text-gray-500 text-center mt-1 truncate w-16">
          {file.name}
        </p>
      </div>
    );
  };

  const renderMessage = (message: Message) => {
    const sender = getSenderInfo(message.sender_id);
    const isCurrentUser = message.sender_id === currentUser;
    const isHighlighted = highlightedMessageId === message.id;

    return (
      <div
        key={message.id}
        id={`message-${message.id}`}
        className={`flex mb-4 ${isCurrentUser ? 'justify-end' : 'justify-start'} ${
          isHighlighted ? 'bg-yellow-100 rounded-lg p-2 -m-2' : ''
        } transition-colors duration-300`}
      >
        {!isCurrentUser && (
          <img
            src={sender?.avatar_url || 'chatv3/public/default.png'}
            className="w-8 h-8 rounded-full mr-2 flex-shrink-0"
          />
        )}
        <div className={`max-w-xs lg:max-w-md ${isCurrentUser ? 'order-1' : 'order-2'}`}>
          {!isCurrentUser && activeRoom?.room.type === 'group' && (
            <p className="text-xs text-gray-500 mb-1">{sender?.name}</p>
          )}
          <div
            className={`px-4 py-2 rounded-lg ${
              isCurrentUser
                ? 'bg-green-500 text-white'
                : 'bg-white border border-gray-200 text-gray-900'
            }`}
          >
            {message.message && (
              <p className="text-sm whitespace-pre-wrap">
                {showMessageSearch && messageSearchQuery ? 
                  highlightSearchText(message.message, messageSearchQuery) : 
                  message.message
                }
              </p>
            )}
            {message.attachments.map(attachment => renderAttachment(attachment))}
            <p
              className={`text-xs mt-1 ${isCurrentUser ? 'text-green-100' : 'text-gray-500'} text-right`}
            >
              {formatTime(message.created_at)}
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        multiple
        accept="image/*,video/*,.pdf"
        className="hidden"
      />

      <input
  type="file"
  ref={groupImageInputRef}
  onChange={handleGroupImageSelect}
  accept="image/*"
  className="hidden"
/>

      {/* Sidebar */}
      {showSidebar && (
        <div className="w-full md:w-1/3 lg:w-1/4 bg-white border-r border-gray-300 flex flex-col">
          {/* Sidebar Header */}
          <div className="p-4 bg-gray-50 border-b border-gray-300">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-semibold text-gray-800">Chats</h1>
              <div className="flex space-x-2">
                 <button 
      onClick={handleCreateChatToggle}
      className="p-2 hover:bg-gray-200 rounded-full transition-colors"
      title="Create new chat"
    >
      <Plus className="w-5 h-5 text-gray-600" />
    </button>
                <button className="p-2 hover:bg-gray-200 rounded-full">
                  <MoreVertical className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search "
                className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
          </div>

          {/* Chat List */}
          <div className="flex-1 overflow-y-auto">
            {filteredChatRooms.map(chatRoom => {
              const lastMessage = chatRoom.messages[chatRoom.messages.length - 1];
              const lastMessageTime = lastMessage ? formatTime(lastMessage.created_at) : '';

              return (
                <div
                  key={chatRoom.room.id}
                  onClick={() => {
                    setActiveRoomId(chatRoom.room.id);
                    if (isMobile) setShowSidebar(false);
                    // Reset search when switching rooms
                    setShowMessageSearch(false);
                    setMessageSearchQuery('');
                    setSearchResults([]);
                    setCurrentSearchIndex(-1);
                    setHighlightedMessageId(null);
                  }}
                  className={`flex items-center p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 ${
                    activeRoomId === chatRoom.room.id ? 'bg-green-50' : ''
                  }`}
                >
                  <img
                    src={chatRoom.room.image_url || '/path/to/default-avatar.png'}
                    alt={chatRoom.room.name}
                    className="w-12 h-12 rounded-full object-cover mr-3"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {chatRoom.room.name}
                      </h3>
                      <span className="text-xs text-gray-500 ml-2">{lastMessageTime}</span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">
                      {lastMessage?.message || 'No messages yet'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative">
        {activeRoom ? (
          <>
            {/* Chat Header */}
            <div className="bg-white border-b border-gray-300">
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {isMobile && (
                      <button
                        onClick={() => setShowSidebar(true)}
                        className="p-2 hover:bg-gray-100 rounded-full mr-2"
                      >
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                      </button>
                    )}
                    <img
                      src={activeRoom.room.image_url}
                      alt={activeRoom.room.name}
                      className="w-10 h-10 rounded-full object-cover mr-3 cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={handleParticipantsToggle}
                    />
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">
                        {activeRoom.room.name}
                      </h2>
                      <p className="text-sm text-gray-500">
                        {activeRoom.participants.length} participants
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={handleMessageSearchToggle}
                      className={`p-2 hover:bg-gray-200 rounded-full transition-colors ${
                        showMessageSearch ? 'bg-green-100 text-green-600' : ''
                      }`}
                    >
                      <Search className="w-5 h-5 text-gray-600" />
                    </button>
                    <button className="p-2 hover:bg-gray-100 rounded-full">
                      <Video className="w-5 h-5 text-gray-600" />
                    </button>
                    <button className="p-2 hover:bg-gray-100 rounded-full">
                      <Phone className="w-5 h-5 text-gray-600" />
                    </button>
                    <button className="p-2 hover:bg-gray-100 rounded-full">
                      <MoreVertical className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Message Search Bar */}
              {showMessageSearch && (
                <div className="px-4 pb-4 border-t border-gray-200 bg-gray-50">
                  <div className="flex items-center space-x-2 mt-3">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        ref={messageSearchInputRef}
                        type="text"
                        placeholder="Search messages..."
                        value={messageSearchQuery}
                        onChange={handleMessageSearchChange}
                        onKeyDown={handleMessageSearchKeyPress}
                        className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
                      />
                    </div>
                    {searchResults.length > 0 && (
                      <div className="flex items-center space-x-1">
                        <span className="text-sm text-gray-600 whitespace-nowrap">
                          {currentSearchIndex + 1} of {searchResults.length}
                        </span>
                        <button
                          onClick={() => navigateSearchResults('prev')}
                          className="p-1 hover:bg-gray-200 rounded text-gray-600"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => navigateSearchResults('next')}
                          className="p-1 hover:bg-gray-200 rounded text-gray-600"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    <button
                      onClick={handleMessageSearchToggle}
                      className="p-2 hover:bg-gray-200 rounded-full text-gray-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {messageSearchQuery && searchResults.length === 0 && (
                    <p className="text-sm text-gray-500 mt-2">No messages found</p>
                  )}
                </div>
              )}
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activeRoom.messages.map(renderMessage)}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="bg-white border-t border-gray-300 p-4">
              {/* Pending Attachments Preview */}
              {pendingAttachments.length > 0 && (
                <div className="mb-3 p-2 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-2">Attachments:</p>
                  <div className="flex flex-wrap">
                    {pendingAttachments.map((file, index) => 
                      renderPendingAttachment(file, index)
                    )}
                  </div>
                </div>
              )}
              
              <div className="flex items-end space-x-2">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <Paperclip className="w-5 h-5 text-gray-600" />
                </button>
                <div className="flex-1">
                  <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="w-full resize-none rounded-lg border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-green-500 max-h-32 bg-white text-black"  
                  />
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() && pendingAttachments.length === 0}
                  className={`p-3 rounded-full transition-colors ${
                    newMessage.trim() || pendingAttachments.length > 0
                      ? 'bg-green-500 hover:bg-green-600 text-white'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Welcome to Chat
              </h3>
              <p className="text-gray-500">
                Select a conversation to start messaging
              </p>
            </div>
          </div>
        )}

        {/* Create Chat/Group Modal */}
{showCreateChat && (
  <>
    {/* Backdrop */}
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-40"
      onClick={handleCreateChatToggle}
    />
    
    {/* Modal */}
    <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl z-50 w-[500px] max-w-[90vw] max-h-[80vh] overflow-hidden">
      {/* Modal Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          {createChatStep === 'details' && (
            <button
              onClick={() => setCreateChatStep('participants')}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-gray-600" />
            </button>
          )}
          <h3 className="text-lg font-semibold text-gray-900">
            {createChatStep === 'participants' ? 'Select Participants' : 'Group Details'}
          </h3>
        </div>
        <button
          onClick={handleCreateChatToggle}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Modal Content */}
      <div className="p-6 max-h-96 overflow-y-auto">
        {createChatStep === 'participants' ? (
          <>
            {/* Participant Search */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={participantSearchQuery}
                  onChange={(e) => setParticipantSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
                />
              </div>
            </div>

            {/* Selected Participants */}
            {selectedParticipants.length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Selected ({selectedParticipants.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedParticipants.map(participant => (
                    <div
                      key={participant.id}
                      className="flex items-center bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm"
                    >
                      <img
                        src={participant.avatar_url}
                        alt={participant.name}
                        className="w-5 h-5 rounded-full mr-2"
                      />
                      {participant.name}
                      <button
                        onClick={() => handleParticipantToggle(participant)}
                        className="ml-2 text-green-600 hover:text-green-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Available Users List */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700 mb-2">Available Users</p>
              {filteredAvailableUsers.map(user => {
                const isSelected = selectedParticipants.some(p => p.id === user.id);
                const roleInfo = getRoleDisplay(user.role);
                
                return (
                  <div
                    key={user.id}
                    onClick={() => handleParticipantToggle(user)}
                    className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                      isSelected 
                        ? 'bg-green-50 border border-green-200' 
                        : 'hover:bg-gray-50 border border-gray-200'
                    }`}
                  >
                    <div className="relative">
                      <img
                        src={user.avatar_url}
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover mr-3"
                      />
                      {isSelected && (
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <h4 className="text-sm font-semibold text-gray-900 truncate">
                          {user.name}
                        </h4>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${roleInfo.color}`}>
                          {roleInfo.text}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 truncate">{user.email}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* Group Details Step */
          <div className="space-y-4">
            {/* Group Image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Group Picture
              </label>
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                  {groupImagePreview ? (
                    <img
                      src={groupImagePreview}
                      alt="Group preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Users className="w-8 h-8 text-gray-400" />
                  )}
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => groupImageInputRef.current?.click()}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload</span>
                  </button>
                  {groupImagePreview && (
                    <button
                      onClick={removeGroupImage}
                      className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Group Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Group Name
              </label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Enter group name..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-black bg-white"
              />
            </div>

            {/* Participants Preview */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Participants ({selectedParticipants.length + 1})
              </label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {/* Current user */}
                <div className="flex items-center p-2 bg-gray-50 rounded-lg">
                  <img
                    src="https://picsum.photos/id/1/40/40"
                    alt="You"
                    className="w-8 h-8 rounded-full object-cover mr-3"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">You (Admin)</p>
                  </div>
                </div>
                {/* Selected participants */}
                {selectedParticipants.map(participant => (
                  <div key={participant.id} className="flex items-center p-2 bg-gray-50 rounded-lg">
                    <img
                      src={participant.avatar_url}
                      alt={participant.name}
                      className="w-8 h-8 rounded-full object-cover mr-3"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{participant.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Footer */}
      <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-between">
        <div className="text-sm text-gray-500">
          {createChatStep === 'participants' 
            ? `${selectedParticipants.length} participant${selectedParticipants.length !== 1 ? 's' : ''} selected`
            : 'Review and create group'
          }
        </div>
        <div className="flex space-x-2">
          <button
            onClick={handleCreateChatToggle}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={createChatStep === 'participants' ? proceedToDetails : handleCreateChat}
            disabled={selectedParticipants.length === 0}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedParticipants.length > 0
                ? 'bg-green-500 hover:bg-green-600 text-white'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {createChatStep === 'participants' 
              ? (selectedParticipants.length === 1 ? 'Start Chat' : 'Next')
              : 'Create Group'
            }
          </button>
        </div>
      </div>
    </div>
  </>
)}

        {/* Participants Modal */}
        {showParticipants && activeRoom && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              onClick={handleParticipantsToggle}
            />
            
            {/* Modal */}
            <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl z-50 w-96 max-w-[90vw] max-h-[80vh] overflow-hidden">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <img
                    src={activeRoom.room.image_url}
                    alt={activeRoom.room.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {activeRoom.room.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {activeRoom.participants.length} participants
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleParticipantsToggle}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Participants List */}
              <div className="max-h-96 overflow-y-auto">
                {activeRoom.participants.map((participant) => {
                  const roleInfo = getRoleDisplay(participant.role);
                  const isCurrentUser = participant.id === currentUser;
                  
                  return (
                    <div
                      key={participant.id}
                      className="flex items-center p-4 hover:bg-gray-50 transition-colors"
                    >
                      <img
                        src={participant.avatar_url || '/path/to/default-avatar.png'}
                        alt={participant.name}
                        className="w-12 h-12 rounded-full object-cover mr-3"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-sm font-semibold text-gray-900 truncate">
                            {participant.name}
                            {isCurrentUser && (
                              <span className="text-xs text-gray-500 ml-1">(You)</span>
                            )}
                          </h4>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${roleInfo.color}`}>
                            {roleInfo.text}
                          </span>
                        </div>
                       
                      </div>
                      
                      {/* Online status indicator (you can customize this) */}
                      <div className="w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                    </div>
                  );
                })}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-gray-200 bg-gray-50">
                <div className="flex items-center justify-between text-sm text-gray-500">
                  
                  <span>Created: {new Date(activeRoom.room.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatInterface;