// frontend/src/components/VideoPlayer.jsx
import { useState, useEffect } from 'react';

const VideoPlayer = ({ videoId, videoTitle, channelName, channelUrl }) => {
    const [title, setTitle] = useState("Welcome to ChatTube - AI-Powered YouTube Video Chat");

    useEffect(() => {
        if (videoId) {
            setTitle("Video Loaded - Ready to Chat!");
        } else {
            setTitle("Welcome to ChatTube - AI-Powered YouTube Video Chat");
        }
    }, [videoId]);
    
    return (
        <section className="flex-2 w-full md:w-3/5">
            <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-lg mb-5">
                {videoId ? (
                    <iframe 
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
                        frameBorder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowFullScreen
                    ></iframe>
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] text-[#aaa]">
                        <div className="w-20 h-20 bg-[rgba(255,255,255,0.1)] rounded-full flex items-center justify-center mb-4">
                            <div className="w-8 h-6 bg-red-600 rounded-md flex items-center justify-center">
                                <div className="w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[10px] border-l-white"></div>
                            </div>
                        </div>
                        <p>Paste a YouTube URL to start chatting with the video</p>
                    </div>
                )}
            </div>
            
            <div className="p-1">
                <h1 className="text-xl font-semibold leading-tight mb-2 text-white">
                    {videoId ? videoTitle || "Untitled Video" : title}
                </h1>

                <div className="flex items-center gap-3">
                    <a 
                    href={channelUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center gap-3"
                    >
                    <div className="w-10 h-10 bg-gradient-to-br from-[#ff6b6b] to-[#ee5a5a] rounded-full flex items-center justify-center font-bold">
                        {channelName ? channelName.charAt(0) : "?"}
                    </div>
                    <div className="text-sm font-medium text-white hover:underline">
                        {channelName || "Unknown Channel"}
                    </div>
                    </a>
                </div>
            </div>

        </section>
    );
};

export default VideoPlayer;