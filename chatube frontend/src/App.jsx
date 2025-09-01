import { useState, useEffect } from 'react';
import Header from './components/Header';
import VideoPlayer from './components/VideoPlayer';
import ChatContainer from './components/ChatContainer';
import Footer from './components/Footer';

const API_BASE_URL = 'http://localhost:8000/api';

function App() {
  const [videoUrl, setVideoUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [videoId, setVideoId] = useState(null);
  const [messages, setMessages] = useState([
    { text: "👋 Welcome to ChatTube! Load a YouTube video and start asking questions about its content.", sender: 'bot' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingVideo, setIsLoadingVideo] = useState(false);
  const [videoTitle, setVideoTitle] = useState('');
  const [channelName, setChannelName] = useState('');
  const [channelUrl, setChannelUrl] = useState('');
  

// useEffect(() => {
//   const savedKey = localStorage.getItem('geminiApiKey');
//   if (savedKey) {
//     // Don't auto-fill input, only send to server
//     setApiKey(savedKey);   
//     saveKeyToServer(savedKey);
//   }
// }, []);

useEffect(() => {
  const savedKey = localStorage.getItem("geminiApiKey");
  if (savedKey) {
    setApiKey(savedKey);  // show it in the input
  }
}, []);

  const showNotification = (message, type) => {
    alert(message); // simple for now
  };

  const saveKeyToServer = async (key) => {
    try {
      const response = await fetch(`${API_BASE_URL}/save_api_key`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: key }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Failed to save API key to server");
      }
    } catch (error) {
      console.error("Error saving API key:", error);
      showNotification(error.message, 'error');
    }
  };

const handleSaveApiKey = async () => {
  if (apiKey.trim()) {
    try {
      const response = await fetch(`${API_BASE_URL}/save_api_key`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_key: apiKey.trim() }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Failed to save API key to server");
      }

      // Save locally for refresh
      localStorage.setItem("geminiApiKey", apiKey.trim());

      showNotification("API key saved successfully!", "success");
    } catch (error) {
      console.error("Error saving API key:", error);
      showNotification(error.message, "error");
    }
  } else {
    showNotification("Please enter a valid API key", "error");
  }
};

  const handleLoadVideo = async () => {
  if (!videoUrl) {
    showNotification('Please enter a YouTube URL', 'error');
    return;
  }

  // ✅ get key from localStorage instead of relying on state
  const savedKey = localStorage.getItem('geminiApiKey');
  if (!savedKey) {
    showNotification('Please save your Gemini API key first.', 'error');
    return;
  }

  setIsLoadingVideo(true);
  try {
    const response = await fetch(`${API_BASE_URL}/load_video`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ video_url: videoUrl }),
    });

    const data = await response.json();

    if (response.ok) {
      setSessionId(data.session_id);
      const newVideoId = extractVideoId(videoUrl);
      setVideoId(newVideoId);
      setVideoTitle(data.title);
      setChannelName(data.channel_name);
      setChannelUrl(data.channel_url);
      setMessages([
        { 
          text: "🎥 Video loaded successfully! I'm ready to answer your questions about this video. What would you like to know?", 
          sender: 'bot' 
        }
      ]);
    } else {
      throw new Error(data.detail || 'Failed to load video');
    }
  } catch (error) {
    console.error("Error loading video:", error);
    showNotification(`Error: ${error.message}`, 'error');
  } finally {
    setIsLoadingVideo(false);
  }
};

  const handleSendMessage = async (message) => {
    if (!message) return;

    setMessages(prev => [...prev, { text: message, sender: 'user' }]);
    setIsTyping(true);

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, question: message }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessages(prev => [...prev, { text: data.answer, sender: 'bot' }]);
      } else {
        throw new Error(data.detail || 'Failed to get a response from the AI');
      }
    } catch (error) {
      console.error("Error chatting:", error);
      setMessages(prev => [...prev, { text: `Error: ${error.message}`, sender: 'bot' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const extractVideoId = (url) => {
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0f0f0f] text-white">
      <Header 
        videoUrl={videoUrl}
        setVideoUrl={setVideoUrl}
        handleLoadVideo={handleLoadVideo}
        apiKey={apiKey}
        setApiKey={setApiKey}
        handleSaveApiKey={handleSaveApiKey}
        isLoadingVideo={isLoadingVideo}
      />
      <main className="flex flex-col md:flex-row gap-6 px-6 md:px-8 pt-3 pb-3 mt-14 flex-1">
        <VideoPlayer 
          videoId={videoId}
          videoTitle={videoTitle}
          channelName={channelName}
          channelUrl={channelUrl}
        />
        <ChatContainer 
          messages={messages}
          onSendMessage={handleSendMessage}
          sessionId={sessionId}
          isTyping={isTyping}
        />
      </main>

      <Footer />
    </div>
  );
}

export default App;
