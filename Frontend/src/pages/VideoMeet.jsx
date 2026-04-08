import { useEffect, useRef, useState } from "react";
import { Badge, IconButton, TextField } from "@mui/material";
import Button from "@mui/material/Button";
import { io } from "socket.io-client";
import styles from '../styles/VideoComponent.module.css'
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import CallEndIcon from '@mui/icons-material/CallEnd';
import MicOnIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare';
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import ChatIcon from '@mui/icons-material/Chat';
import server from "../environment";
import { useNavigate } from "react-router-dom";

const server_url = server;

const connections = {};

const peerConfigConnections = {
  'iceServers': [                         // ICE = Interactive Connectivity Establishment
    { 'urls': 'stun:stun.l.google.com:19302' }
  ]
}

// ✅ RemoteVideo goes HERE — outside and above VideoMeet
const RemoteVideo = ({ socketId, stream }) => {
  const ref = useRef();

  useEffect(() => {
    if (ref.current && stream) {
      ref.current.srcObject = stream;
    }
  }, [stream]);

  return <video ref={ref} autoPlay playsInline data-socket={socketId} />;
};

const VideoMeet = () => {

  const navigate = useNavigate();
  const socketRef = useRef();

  const socketIdRef = useRef();

  const localVideoRef = useRef()

  const [videoAvailable, setVideoAvailable] = useState(true);

  const [audioAvailable, setAudioAvailable] = useState(true);

  const [video, setVideo] = useState();

  const [audio, setAudio] = useState();

  const [screen, setScreen] = useState();

  const [showModal, setShowModal] = useState(false);

  const [screenAvailable, setScreenAvailable] = useState();

  const [messages, setMessages] = useState([]);

  const [message, setMessage] = useState('');

  const [newMessages, setNewMessages] = useState(0);

  const [askForUsername, setAskForUsername] = useState(true);

  const [username, setUsername] = useState('');

  const videoRef = useRef([]);

  const [videos, setVideos] = useState([])


  // Todo
  // if(isChrome() === false){

  // }


  const getPermission = async () => {
    try {
      const videoPermission = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoPermission) {
        setVideoAvailable(true);
      } else {
        setVideoAvailable(false);
      }

      const audioPermission = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (audioPermission) {
        setAudioAvailable(true);
      } else {
        setAudioAvailable(false);
      }

      if (navigator.mediaDevices.getDisplayMedia) {
        setScreenAvailable(true);
      } else {
        setScreenAvailable(false);
      }

      let userMediaStream;

      if (videoAvailable || audioAvailable) {
        userMediaStream = await navigator.mediaDevices.getUserMedia({ video: videoAvailable, audio: audioAvailable });

        if (userMediaStream) {
          window.localStream = userMediaStream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = userMediaStream;
          }
        }
      }

    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    getPermission();
  }, [])

  const getUserMediaSuccess = (stream) => {
    try {
      window.localStream.getTracks().forEach(track => track.stop());
    } catch (e) { console.log(e) }

    window.localStream = stream;
    localVideoRef.current.srcObject = stream;

    for (let id in connections) {
      if (id === socketIdRef.current) continue;

      let videoTrack = stream.getVideoTracks()[0];
      let audioTrack = stream.getAudioTracks()[0];

      let senders = connections[id].getSenders();

      let videoSender = senders.find(s => s.track && s.track.kind === 'video');
      let audioSender = senders.find(s => s.track && s.track.kind === 'audio');

      if (videoSender && videoTrack) videoSender.replaceTrack(videoTrack).catch(e => console.log(e));
      if (audioSender && audioTrack) audioSender.replaceTrack(audioTrack).catch(e => console.log(e));
      if (!videoSender && videoTrack) connections[id].addTrack(videoTrack, stream);
      if (!audioSender && audioTrack) connections[id].addTrack(audioTrack, stream);

      // ✅ FIX 2: Prevent multiple offers.
      // Only create an offer if the signaling state is 'stable',
      // meaning no negotiation is currently in progress. This prevents
      // overlapping negotiations that can lead to errors and broken states.
      if (connections[id].signalingState === "stable") { // modified
        connections[id].createOffer().then(description => {
          console.log(description);
          connections[id].setLocalDescription(description)
            .then(() => {
              socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
            })
            .catch(e => console.log(e));
        })
      } else {
        // Log if an offer is attempted in a non-stable state,
        // which indicates an ongoing negotiation. This helps in debugging.
        console.log(`Skipping createOffer for ${id} due to signalingState: ${connections[id].signalingState}`);
      }
    }

    stream.getTracks().forEach(track => track.onended = () => {
      setVideo(false);
      setAudio(false);

      try {
        let tracks = localVideoRef.current.srcObject.getTracks()
        tracks.forEach(track => track.stop())
      } catch (e) { console.log(e) }


      // TODO:BlackSilence
      let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
      window.localStream = blackSilence();
      localVideoRef.current.srcObject = window.localStream;


      for (let id in connections) {
        let videoTrack = window.localStream.getVideoTracks()[0];
        let audioTrack = window.localStream.getAudioTracks()[0];

        let senders = connections[id].getSenders();

        let videoSender = senders.find(s => s.track && s.track.kind === 'video');
        let audioSender = senders.find(s => s.track && s.track.kind === 'audio');

        if (videoSender && videoTrack) videoSender.replaceTrack(videoTrack).catch(e => console.log(e));
        if (audioSender && audioTrack) audioSender.replaceTrack(audioTrack).catch(e => console.log(e));
        if (!videoSender && videoTrack) connections[id].addTrack(videoTrack, window.localStream);
        if (!audioSender && audioTrack) connections[id].addTrack(audioTrack, window.localStream);

        // ✅ FIX 2: Prevent multiple offers.
        // Only create an offer if the signaling state is 'stable' to avoid negotiation conflicts.
        if (connections[id].signalingState === "stable") { // modified
          connections[id].createOffer().then(description => {
            connections[id].setLocalDescription(description)
              .then(() => {
                socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
              })
              .catch(e => console.log(e));
          })
        } else {
          console.log(`Skipping createOffer for ${id} due to signalingState: ${connections[id].signalingState}`);
        }
      }

    })

  }


  const getUserMedia = () => {
    if ((video && videoAvailable) || (audio && audioAvailable)) {
      navigator.mediaDevices.getUserMedia({ video: video, audio: audio })
        .then(getUserMediaSuccess) //TODO: getUserMediaSuccess()
        .then((stream) => { })
        .catch((e) => console.log(e));
    } else {
      try {
        let tracks = localVideoRef.current.srcObject.getTracks();
        tracks.forEach(track => track.stop())
      } catch (e) {
        console.log(e);
      }
    }
  }

  useEffect(() => {
    if (video !== undefined && audio !== undefined) {
      getUserMedia()
    }
  }, [audio, video])


  //TODO
  const gotMessageFromServer = (fromId, message) => {
    let signal = JSON.parse(message);

    if (fromId !== socketIdRef.current) {
      if (signal.sdp) {
        connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
          if (signal.sdp.type === 'offer') {

            if (connections[fromId].signalingState !== 'have-remote-offer') { // modify the whole line
              console.log('wrong state: ', connections[fromId].signalingState); // modify the whole line
              return; // modify the whole line
            } // modify the whole line

            connections[fromId].createAnswer().then((description) => {
              connections[fromId].setLocalDescription(description).then(() => {
                socketRef.current.emit('signal', fromId, JSON.stringify({ 'sdp': connections[fromId].localDescription }));
              }).catch(e => console.log(e));
            }).catch(e => console.log(e));
          }
        }).catch(e => console.log(e));
      }

      if (signal.ice) {
        connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch(e => console.log(e));
      }
    }
  }

  //TODO: addMessage
  const addMessage = (data, sender, socketIdSender) => {
    setMessages((prevMessages) => [
      ...prevMessages,
      { sender: sender, data: data }
    ]);

    if (socketIdSender !== socketIdRef.current) {
      setNewMessages((prevNewMessages) => prevNewMessages + 1)
    }
  }


  const connectToSocketServer = () => {
    socketRef.current = io.connect(server_url, { secure: false })

    socketRef.current.on('signal', gotMessageFromServer)

    socketRef.current.on('connect', () => {

      socketRef.current.emit('join-call', window.location.href);

      socketIdRef.current = socketRef.current.id;

      socketRef.current.on('chat-message', addMessage);

      socketRef.current.on('user-left', (id) => {
        setVideos((videos) => videos.filter((video) => video.socketId !== id))
      })

      socketRef.current.on('user-joined', (id, clients) => {
        clients.forEach((socketListId) => {

          if (connections[socketListId]) return;

          connections[socketListId] = new RTCPeerConnection(peerConfigConnections)

          // Event handler for ICE candidates.
          // Candidates are exchanged to establish a direct connection between peers.
          connections[socketListId].onicecandidate = (event) => {
            if (event.candidate !== null) {
              socketRef.current.emit('signal', socketListId, JSON.stringify({ 'ice': event.candidate }))
            }
          }

          // ⚠️ Deprecated API: onaddstream() is replaced by ontrack() for modern WebRTC.
          // ontrack is called for each MediaStreamTrack added to the RTCPeerConnection by the remote peer.
          // This modern API provides more detailed information about individual tracks.
          connections[socketListId].ontrack = (event) => {
            const remoteStream = event.streams[0]; // Get the MediaStream associated with the track
            if (!remoteStream) return; // Ensure there's a stream to prevent errors.

            setVideos((currentVideos) => {
              const videoExists = currentVideos.find(video => video.socketId === socketListId);
              if (videoExists) {
                const updatedVideos = currentVideos.map(video =>
                  video.socketId === socketListId ? { ...video, stream: remoteStream } : video
                );
                videoRef.current = updatedVideos;
                return updatedVideos;
              } else {
                const newVideo = {
                  socketId: socketListId,
                  stream: remoteStream,
                  playsInline: true,
                  autoPlay: true
                };
                const updatedVideos = [...currentVideos, newVideo];
                videoRef.current = updatedVideos;
                return updatedVideos;
              }
            });
          };

          if (window.localStream !== undefined && window.localStream !== null) {
            // ⚠️ Deprecated API: addStream() is replaced by addTrack() for modern WebRTC.
            // Iterate over all tracks in the local stream and add them individually to the peer connection.
            // This is the recommended way to send media to a remote peer.
            window.localStream.getTracks().forEach(track => connections[socketListId].addTrack(track, window.localStream));
          } else {
            //TODO: BlackSilence
            let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
            window.localStream = blackSilence();
            // ⚠️ Deprecated API: addStream() is replaced by addTrack() for modern WebRTC.
            window.localStream.getTracks().forEach(track => connections[socketListId].addTrack(track, window.localStream));
          }

        })


        if (id === socketIdRef.current) {
          // This block is for the user who just joined to send offers to existing users.
          for (let id2 in connections) {
            if (id2 === socketIdRef.current) continue

            try {
              // ⚠️ Deprecated API: addStream() is replaced by addTrack() for modern WebRTC.
              // Ensure all local tracks are added to the new peer connection for the outgoing offer.
              window.localStream.getTracks().forEach(track => {
                connections[id2].addTrack(track, window.localStream);
              });
            } catch (e) { }

            if (connections[id2].signalingState === "stable") { // modified
              connections[id2].createOffer().then((description) => {
                connections[id2].setLocalDescription(description)
                  .then(() => {
                    socketRef.current.emit('signal', id2, JSON.stringify({ 'sdp': connections[id2].localDescription }))
                  })
                  .catch((e) => console.log(e))
              })
            } else {
              console.log(`Skipping createOffer for ${id2} due to signalingState: ${connections[id2].signalingState}`);
            }
          }
        }

      })
    })

  }

  let silence = () => {
    let ctx = new AudioContext()
    let oscillator = ctx.createOscillator()
    let dst = oscillator.connect(ctx.createMediaStreamDestination())
    oscillator.start()
    ctx.resume()
    return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false })
  }

  let black = ({ width = 640, height = 480 } = {}) => {
    let canvas = Object.assign(document.createElement('canvas'), { width, height })
    canvas.getContext('2d').fillRect(0, 0, width, height)
    let stream = canvas.captureStream()
    return Object.assign(stream.getVideoTracks()[0], { enabled: false })
  }


  const getMedia = () => {
    setVideo(videoAvailable)
    setAudio(audioAvailable)

    connectToSocketServer()
  }


  const connect = () => {
    if (username === '') {
      return;
    }
    setAskForUsername(false);
    getMedia()
  }

  const handleVideo = () => {
    setVideo(!video);
  }

  const handleAudio = () => {
    setAudio(!audio);
  }

  const getDislayMediaSuccess = (stream) => {
    try {
      window.localStream.getTracks().forEach(track => track.stop());
    } catch (e) {
      console.log(e);
    }

    window.localStream = stream;
    localVideoRef.current.srcObject = stream;

    for (let id in connections) {
      if (id === socketIdRef.current) continue;
      try {
        window.localStream.getTracks().forEach(track => {
          connections[id].addTrack(track, window.localStream)
        })
      } catch (e) { console.log(e) }

      if (connections[id].signalingState === 'stable') {
        connections[id].createOffer().then((description) => {
          connections[id].setLocalDescription(description)
            .then(() => {
              socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
            })
            .catch(e => console.log(e));
        })
      }
      else {
        console.log(`skipping createoffer for ${id2} due to signalingState: ${connections[id].signalingState}`)
      }
    }


    stream.getTracks().forEach(track => track.onended = () => {
      setScreen(false)

      try {
        let tracks = localVideoRef.current.srcObject.getTracks()
        tracks.forEach(track => track.stop())
      } catch (e) { console.log(e) }


      // TODO:BlackSilence
      let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
      window.localStream = blackSilence();
      localVideoRef.current.srcObject = window.localStream;

      getUserMedia()
    })


  }

  const getDisplayMedia = () => {
    if (screen) {
      if (navigator.mediaDevices.getDisplayMedia) {
        navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
          .then(getDislayMediaSuccess)
          .then((stream) => { })
          .catch(e => console.log(e));
      }
    }
  }

  useEffect(() => {
    if (screen != undefined) {
      getDisplayMedia()
    }
  })

  const handleScreen = () => {
    setScreen(!screen)
  }


  const sendMessage = () => {
    socketRef.current.emit('chat-message', message, username);
    setMessage('');
  }

  let handleEndCall = () => {
    try {
      let tracks = localVideoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop())
    } catch (e) { }

    navigate("/home");
  }

  return (
    <div>
      {askForUsername === true ?

        <div className="min-h-screen w-full flex flex-col justify-center items-center gap-5 ">
          <h2 className="text-3xl font-bold tracking-wide">Enter into lobbey</h2>

          <div className="sm:w-[40vw] w-[80vw] ">
            <video className="rounded-xl w-full" ref={localVideoRef} autoPlay muted></video>
          </div>
          <div className="flex items-center gap-5">
            <TextField
              required
              id="outlined-basic"
              label="Username"
              value={username}
              variant="outlined"
              onChange={(e) => setUsername(e.target.value)}
            />
            <Button variant="contained" onClick={connect}>Connect</Button>
          </div>

        </div> :

        <div className={styles.meetVideoContainer}>

          {showModal ? <div className={styles.chatRoom}>
            <div className={styles.chatContainer}>
              <h1>Chat</h1>

              <div className={styles.chattingDisplay}>

                {messages.length !== 0 ? messages.map((item, index) => {
                  return (
                    <div style={{ marginBottom: '5px' }} key={index}>
                      <p style={{ fontWeight: 'bold' }}>{item.sender}</p>
                      <p>{item.data}</p>
                    </div>
                  )
                }) : <p>No new Messages</p>}

              </div>

              <div className={styles.chattingArea}>
                <TextField id="outlined-basic" label="Enter your chat" variant="outlined" onChange={(e) => setMessage(e.target.value)} value={message} />
                <Button onClick={sendMessage} variant="contained">Send</Button>
              </div>
            </div>
          </div> : <></>}


          <div className={styles.buttonContainers}>
            <IconButton onClick={handleVideo} style={{ color: 'white' }}>
              {video === true ? <VideocamIcon /> : <VideocamOffIcon />}
            </IconButton>
            <IconButton onClick={handleEndCall} style={{ color: 'red' }}>
              <CallEndIcon />
            </IconButton>
            <IconButton onClick={handleAudio} style={{ color: 'white' }}>
              {audio == true ? <MicOnIcon /> : <MicOffIcon />}
            </IconButton>

            {screenAvailable === true ?
              <IconButton onClick={handleScreen} style={{ color: 'white' }}>
                {screen === true ? <ScreenShareIcon /> : <StopScreenShareIcon />}
              </IconButton> : <></>}

            <Badge badgeContent={newMessages} max={20} color="secondary">
              <IconButton onClick={() => setShowModal(!showModal)} style={{ color: 'white' }}>
                <ChatIcon />
              </IconButton>
            </Badge>

          </div>

          <video className={styles.meetUserVideo} ref={localVideoRef} autoPlay muted></video>

          <div className={styles.conferenceView}>
            {videos.map((video) => (
              <div key={video.socketId}>
                <RemoteVideo socketId={video.socketId} stream={video.stream} />
              </div>
            ))}
          </div>
        </div>
      }
    </div>
  )
}

export default VideoMeet