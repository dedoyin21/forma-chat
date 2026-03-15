import { useEffect, useRef, useState } from 'react';
import ConversationList from './ConversationList';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import { Search, X } from 'lucide-react';
import type { WebSocketService } from '../../services/webSocketService';
import type { AuthUser, Conversation, Message } from '../../types/chat';

interface ChatLayoutProps {
  conversations: Conversation[];
  messages: Message[];
  selectedConversation: string;
  onSelectConversation: (id: string) => void;
  onSendMessage: (message: string) => void;
  users: AuthUser[];
  onStartDirectChat: (userId: string) => void;
  onCreateGroup: (groupName: string, memberIds: string[]) => void;
  socket: WebSocketService;
  user: AuthUser;
}

export default function ChatLayout({
  conversations,
  messages,
  selectedConversation,
  onSelectConversation,
  onSendMessage,
  users,
  onStartDirectChat,
  onCreateGroup,
  socket,
  user,
}: ChatLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [selectedGroupMemberIds, setSelectedGroupMemberIds] = useState<string[]>([]);
  const [inCall, setInCall] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [remoteScreenSharing, setRemoteScreenSharing] = useState(false);
  const [callStatus, setCallStatus] = useState('');

  const previousConversationRef = useRef(selectedConversation);
  const selectedConversationRef = useRef(selectedConversation);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  const selectedConv = conversations.find((c) => c.id === selectedConversation);

  useEffect(() => {
    selectedConversationRef.current = selectedConversation;
  }, [selectedConversation]);

  const clearRemoteStream = () => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
  };

  const clearLocalStream = () => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
  };

  const stopStream = (stream: MediaStream | null) => {
    stream?.getTracks().forEach((track) => track.stop());
  };

  const endCall = (notifyRemote: boolean) => {
    if (notifyRemote) {
      socket.emit('call:end', {
        roomId: selectedConversationRef.current,
        from: user.name,
      });
    }

    peerConnectionRef.current?.close();
    peerConnectionRef.current = null;
    stopStream(localStreamRef.current);
    if (cameraStreamRef.current !== localStreamRef.current) {
      stopStream(cameraStreamRef.current);
    }
    localStreamRef.current = null;
    cameraStreamRef.current = null;
    clearLocalStream();
    clearRemoteStream();
    setInCall(false);
    setIsScreenSharing(false);
    setRemoteScreenSharing(false);
    setCallStatus('');
  };

  const ensurePeerConnection = (roomId: string) => {
    if (peerConnectionRef.current) {
      return peerConnectionRef.current;
    }

    const peerConnection = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStreamRef.current as MediaStream);
      });
    }

    peerConnection.onicecandidate = (event) => {
      if (!event.candidate) {
        return;
      }

      socket.emit('call:ice-candidate', {
        roomId,
        from: user.name,
        candidate: event.candidate,
      });
    };

    peerConnection.ontrack = (event) => {
      if (!remoteVideoRef.current) {
        return;
      }

      remoteVideoRef.current.srcObject = event.streams[0];
      setCallStatus('In call');
    };

    peerConnectionRef.current = peerConnection;
    return peerConnection;
  };

  const startCall = async () => {
    if (inCall) {
      return;
    }

    try {
      const roomId = selectedConversationRef.current;
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = mediaStream;
      cameraStreamRef.current = mediaStream;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = mediaStream;
      }

      const peerConnection = ensurePeerConnection(roomId);
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      socket.emit('call:offer', {
        roomId,
        from: user.name,
        offer,
      });

      setInCall(true);
      setCallStatus('Calling...');
    } catch {
      setCallStatus('Unable to access camera/mic.');
    }
  };

  const startScreenShare = async () => {
    if (!inCall || !peerConnectionRef.current) {
      setCallStatus('Start a call first to share your screen.');
      return;
    }

    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      const screenTrack = displayStream.getVideoTracks()[0];
      const videoSender = peerConnectionRef.current
        .getSenders()
        .find((sender) => sender.track?.kind === 'video');

      if (videoSender) {
        await videoSender.replaceTrack(screenTrack);
      }

      localStreamRef.current = displayStream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = displayStream;
      }

      screenTrack.onended = () => {
        void stopScreenShare();
      };

      setIsScreenSharing(true);
      socket.emit('screen-share:start', {
        roomId: selectedConversationRef.current,
        from: user.name,
      });
    } catch {
      setCallStatus('Screen share was cancelled.');
    }
  };

  const stopScreenShare = async () => {
    if (!isScreenSharing || !peerConnectionRef.current) {
      return;
    }

    const cameraTrack = cameraStreamRef.current?.getVideoTracks()[0];
    const videoSender = peerConnectionRef.current
      .getSenders()
      .find((sender) => sender.track?.kind === 'video');

    if (cameraTrack && videoSender) {
      await videoSender.replaceTrack(cameraTrack);
      localStreamRef.current = cameraStreamRef.current;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = cameraStreamRef.current;
      }
    }

    setIsScreenSharing(false);
    socket.emit('screen-share:stop', {
      roomId: selectedConversationRef.current,
      from: user.name,
    });
  };

  useEffect(() => {
    const handleOffer = async ({ roomId, offer }: { roomId: string; offer: RTCSessionDescriptionInit }) => {
      if (roomId !== selectedConversationRef.current) {
        return;
      }

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        localStreamRef.current = mediaStream;
        cameraStreamRef.current = mediaStream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = mediaStream;
        }

        const peerConnection = ensurePeerConnection(roomId);
        await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);

        socket.emit('call:answer', {
          roomId,
          from: user.name,
          answer,
        });

        setInCall(true);
        setCallStatus('In call');
      } catch {
        setCallStatus('Unable to answer incoming call.');
      }
    };

    const handleAnswer = async ({ roomId, answer }: { roomId: string; answer: RTCSessionDescriptionInit }) => {
      if (roomId !== selectedConversationRef.current || !peerConnectionRef.current) {
        return;
      }

      await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer));
      setCallStatus('In call');
    };

    const handleIceCandidate = async ({
      roomId,
      candidate,
    }: {
      roomId: string;
      candidate: RTCIceCandidateInit;
    }) => {
      if (roomId !== selectedConversationRef.current || !peerConnectionRef.current) {
        return;
      }

      await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    };

    const handleCallEnded = ({ roomId }: { roomId: string }) => {
      if (roomId !== selectedConversationRef.current) {
        return;
      }

      endCall(false);
      setCallStatus('Call ended.');
    };

    const handleRemoteScreenShareStart = ({ roomId }: { roomId: string }) => {
      if (roomId === selectedConversationRef.current) {
        setRemoteScreenSharing(true);
      }
    };

    const handleRemoteScreenShareStop = ({ roomId }: { roomId: string }) => {
      if (roomId === selectedConversationRef.current) {
        setRemoteScreenSharing(false);
      }
    };

    socket.on('call:offer', handleOffer);
    socket.on('call:answer', handleAnswer);
    socket.on('call:ice-candidate', handleIceCandidate);
    socket.on('call:end', handleCallEnded);
    socket.on('screen-share:start', handleRemoteScreenShareStart);
    socket.on('screen-share:stop', handleRemoteScreenShareStop);

    return () => {
      socket.off('call:offer', handleOffer);
      socket.off('call:answer', handleAnswer);
      socket.off('call:ice-candidate', handleIceCandidate);
      socket.off('call:end', handleCallEnded);
      socket.off('screen-share:start', handleRemoteScreenShareStart);
      socket.off('screen-share:stop', handleRemoteScreenShareStop);
    };
  }, [socket, user.name]);

  useEffect(() => {
    return () => {
      endCall(false);
    };
  }, []);

  useEffect(() => {
    if (previousConversationRef.current !== selectedConversation && inCall) {
      endCall(true);
    }

    previousConversationRef.current = selectedConversation;
  }, [inCall, selectedConversation]);

  const handleSelectConversation = (id: string) => {
    onSelectConversation(id);
    if (window.innerWidth < 1024) setSidebarOpen(false);
  };

  const matchingUsers = users.filter((candidate) =>
    candidate.name.toLowerCase().includes(userSearchQuery.toLowerCase()),
  );

  const toggleGroupMember = (memberId: string) => {
    setSelectedGroupMemberIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId],
    );
  };

  const resetGroupDraft = () => {
    setGroupName('');
    setUserSearchQuery('');
    setSelectedGroupMemberIds([]);
  };

  const handleCreateGroup = () => {
    if (!groupName.trim() || selectedGroupMemberIds.length === 0) {
      return;
    }

    onCreateGroup(groupName, selectedGroupMemberIds);
    setShowNewGroupModal(false);
    resetGroupDraft();
  };

  return (
    <div className="h-screen flex overflow-hidden">
      {/* Conversations Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-full lg:w-80' : 'w-0'
        } transition-all duration-300 overflow-hidden shrink-0`}
      >
        <ConversationList
          conversations={conversations}
          selectedConversation={selectedConversation}
          onSelectConversation={handleSelectConversation}
          onStartChat={() => {
            setUserSearchQuery('');
            setShowNewChatModal(true);
          }}
          onCreateGroup={() => setShowNewGroupModal(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-950 min-w-0">
        {selectedConv && (
          <>
            <ChatHeader
              avatar={selectedConv.avatar}
              name={selectedConv.name}
              status={
                selectedConv.type === 'direct'
                  ? selectedConv.online
                    ? 'Active now'
                    : 'Offline'
                  : 'Group · 8 members'
              }
              sidebarOpen={sidebarOpen}
              onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
              inCall={inCall}
              isScreenSharing={isScreenSharing}
              remoteScreenSharing={remoteScreenSharing}
              onStartCall={startCall}
              onEndCall={() => endCall(true)}
              onStartScreenShare={startScreenShare}
              onStopScreenShare={stopScreenShare}
            />
            {(inCall || callStatus) && (
              <div className="bg-gray-100 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-3">
                <div className="flex flex-wrap items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <span className="font-medium">{callStatus || 'In call'}</span>
                  {remoteScreenSharing && (
                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg">
                      Remote user is sharing screen
                    </span>
                  )}
                </div>
              </div>
            )}
            {inCall && (
              <div className="bg-gray-100 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 md:px-6 py-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl overflow-hidden bg-black aspect-video">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden bg-black aspect-video">
                  <video
                    ref={remoteVideoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
            <MessageList messages={messages} isTyping={false} />
            <MessageInput onSendMessage={onSendMessage} />
          </>
        )}
      </div>

      {/* New Group Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Start New Chat
              </h3>
              <button
                onClick={() => {
                  setShowNewChatModal(false);
                  setUserSearchQuery('');
                }}
                className="hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>

            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                placeholder="Search people..."
                className="w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2">
              {matchingUsers.map((candidate) => (
                <button
                  key={candidate.id}
                  onClick={() => {
                    onStartDirectChat(candidate.id);
                    setShowNewChatModal(false);
                    setUserSearchQuery('');
                  }}
                  className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-linear-to-br from-blue-400 to-purple-500 text-white flex items-center justify-center font-semibold">
                    {(candidate.name.trim().charAt(0).toUpperCase() || 'U')}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{candidate.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{candidate.email}</p>
                  </div>
                </button>
              ))}
              {matchingUsers.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
                  No users found.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {showNewGroupModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Create New Group
              </h3>
              <button
                onClick={() => {
                  setShowNewGroupModal(false);
                  resetGroupDraft();
                }}
                className="hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Group Name
                </label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Enter group name..."
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Add Members
                </label>
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    placeholder="Search users..."
                    className="w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="max-h-40 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700">
                  {matchingUsers.map((candidate) => (
                    <label
                      key={candidate.id}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedGroupMemberIds.includes(candidate.id)}
                        onChange={() => toggleGroupMember(candidate.id)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{candidate.name}</span>
                    </label>
                  ))}
                  {matchingUsers.length === 0 && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 px-3 py-3">No users found.</p>
                  )}
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowNewGroupModal(false);
                    resetGroupDraft();
                  }}
                  className="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateGroup}
                  disabled={!groupName.trim() || selectedGroupMemberIds.length === 0}
                  className="flex-1 px-4 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 disabled:cursor-not-allowed text-white rounded-xl transition-colors font-medium"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
