import { useEffect, useRef, useState } from 'react';
import ConversationList from './ConversationList';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import { Search, X, Home, MessageSquareText, Video, CalendarDays, FileText, Radio, Settings, Paperclip, Image as ImageIcon, Smile, Send } from 'lucide-react';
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

  const sidebarActions = [
    { icon: Home, active: false, label: 'Home' },
    { icon: MessageSquareText, active: true, label: 'Messages' },
    { icon: Video, active: false, label: 'Calls' },
    { icon: CalendarDays, active: false, label: 'Calendar' },
    { icon: FileText, active: false, label: 'Files' },
    { icon: Radio, active: false, label: 'Activity' },
    { icon: Settings, active: false, label: 'Settings' },
  ];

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

    stopStream(cameraStreamRef.current);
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
    <div className="h-screen overflow-hidden bg-[#1a1107] text-white">
      <div className="grid h-screen grid-cols-[72px_304px_minmax(0,1fr)_310px] overflow-hidden">
        <aside className="flex flex-col border-r border-[#2f2314] bg-[#1b1208]">
          <div className="flex h-18 items-center justify-center border-b border-[#2f2314]">
            <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff8a00] text-white shadow-sm" aria-label="Workspace">
              <MessageSquareText size={20} />
            </button>
          </div>
          <div className="flex-1 px-2 py-4">
            <div className="space-y-2">
              {sidebarActions.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    title={item.label}
                    className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${item.active ? 'bg-[#4a2f09] text-[#ff8a00]' : 'text-[#b9af9b] hover:bg-[#2a2014] hover:text-white'}`}
                  >
                    <Icon size={20} />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="border-t border-[#2f2314] px-2 py-4">
            <button className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ff8a00] text-white" aria-label="Profile">
              SR
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col border-r border-[#2f2314] bg-[#201408]">
          <div className="border-b border-[#2f2314] px-6 py-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-[18px] font-medium text-white">Luma Design Co</p>
                <p className="text-xs text-[#8f8476]">Workspace</p>
              </div>
              <button className="text-[#8f8476]">⌄</button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8f8476]" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                className="w-full rounded-xl border border-[#342616] bg-[#2a1c0f] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#8f8476] outline-none focus:border-[#ff8a00]"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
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

          <div className="border-t border-[#2f2314] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff8a00] text-sm font-semibold text-white">SR</div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">Sarah R.</p>
                <p className="text-xs text-[#8f8476]">Active now</p>
              </div>
            </div>
          </div>
        </div>

        <main className="flex min-w-0 flex-col border-r border-[#3b3a36] bg-[#2f2d29]">
          {selectedConv && (
            <>
              <div className="flex items-center justify-between border-b border-[#3b3a36] px-6 py-4">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f7efe6] text-xl font-semibold text-[#ff8a00]">
                    {selectedConv.avatar}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-[28px] font-semibold leading-none text-white">{selectedConv.name}</h2>
                    <p className="mt-1 text-sm text-[#b5aca0]">6 members · 2 online</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="h-10 w-10 rounded-xl border border-[#4a4742] text-[#a39a90]">◻</button>
                  <button className="h-10 w-10 rounded-xl border border-[#4a4742] text-[#a39a90]">◻</button>
                  <button className="h-10 w-10 rounded-xl border border-[#4a4742] text-[#a39a90]">◻</button>
                </div>
              </div>

              <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                {(inCall || callStatus) && (
                  <div className="border-b border-[#3b3a36] px-6 py-3 text-sm text-[#ddd6ca]">
                    <span className="font-medium">{callStatus || 'In call'}</span>
                    {remoteScreenSharing && <span className="ml-2 rounded-lg bg-[#ff8a00]/10 px-2 py-1 text-[#ffb44f]">Remote user is sharing screen</span>}
                  </div>
                )}

                {inCall && (
                  <div className="grid grid-cols-1 gap-4 border-b border-[#3b3a36] px-4 py-4 md:grid-cols-2">
                    <div className="aspect-video overflow-hidden rounded-2xl bg-black">
                      <video ref={localVideoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
                    </div>
                    <div className="aspect-video overflow-hidden rounded-2xl bg-black">
                      <video ref={remoteVideoRef} autoPlay playsInline className="h-full w-full object-cover" />
                    </div>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto px-6 py-5">
                  <MessageList messages={messages} isTyping={false} />
                </div>

                <div className="border-t border-[#3b3a36] px-4 py-4">
                  <MessageInput onSendMessage={onSendMessage} />
                </div>
              </div>
            </>
          )}
        </main>

        <aside className="flex min-w-0 flex-col bg-[#2b2926]">
          <div className="border-b border-[#3b3a36] px-6 py-4 text-sm uppercase tracking-[0.16em] text-[#b0a79a]">Members · 6</div>
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 text-sm text-white">
            {[
              ['Sarah R.', 'active', 'SR'],
              ['Maya Lee', 'in call', 'ML'],
              ['Alex J.', 'active', 'AJ'],
              ['Pedro K.', 'busy', 'PK'],
              ['Rita O.', 'away', 'RO'],
            ].map(([name, status, initials]) => (
              <div key={name} className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f7efe6] text-xs font-semibold text-[#ff8a00]">{initials}</div>
                <div className="min-w-0">
                  <p className="font-medium text-white">{name}</p>
                  <p className="text-xs text-[#19c37d]">{status}</p>
                </div>
              </div>
            ))}

            <div className="border-t border-[#3b3a36] pt-4">
              <p className="mb-3 text-[13px] uppercase tracking-[0.16em] text-[#b0a79a]">Pinned files</p>
              <div className="space-y-3">
                {['Design-System-v3', 'Brand Guide 2025', 'Q2 Review Notes'].map((file) => (
                  <div key={file} className="rounded-xl border border-[#3b3a36] bg-[#34312d] px-3 py-3">
                    <p className="text-sm text-white">{file}</p>
                    <p className="text-xs text-[#a39a90]">Today</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[#3b3a36] pt-4">
              <p className="mb-3 text-[13px] uppercase tracking-[0.16em] text-[#b0a79a]">Upcoming</p>
              <div className="rounded-xl border-l-2 border-[#ff8a00] bg-[#3b2e20] px-4 py-4 text-white">
                <p className="text-sm">Design Sync</p>
                <p className="text-xs text-[#d0c6ba]">11:00 AM · 30 min</p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* New Group Modal */}
              <div className="border-t border-[#3b3a36] pt-4">
                <p className="mb-3 text-[13px] uppercase tracking-[0.16em] text-[#b0a79a]">Upcoming</p>
                <div className="rounded-xl border-l-2 border-[#ff8a00] bg-[#3b2e20] px-4 py-4 text-white">
                  <p className="text-sm">Design Sync</p>
                  <p className="text-xs text-[#d0c6ba]">11:00 AM · 30 min</p>
                </div>
              </div>
            </div>
          </aside>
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
