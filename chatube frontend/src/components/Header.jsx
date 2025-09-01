// frontend/src/components/Header.jsx
const Header = ({ 
  videoUrl, 
  setVideoUrl, 
  handleLoadVideo, 
  apiKey, 
  setApiKey, 
  handleSaveApiKey,
  isLoadingVideo
}) => (
  <header className="fixed top-0 left-0 right-0 z-10 flex items-center justify-between h-14 px-4 bg-[#0f0f0f] border-b border-[#3f3f3f]">
    <div className="flex items-center gap-5">
      <a href="#" className="flex items-center gap-2 text-white no-underline">
        <div className="w-8 h-6 bg-red-600 rounded flex items-center justify-center">
          <div className="w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[10px] border-l-white"></div>
        </div>
        <span className="text-xl font-medium tracking-tighter">
          <span className="text-[#ff6b6b] font-semibold">ChatTube</span>
        </span>
      </a>
    </div>
    
    <div className="flex-1 max-w-2xl mx-10 flex items-center h-10">
      <input 
        type="text" 
        className="flex-1 bg-[#121212] border border-r-0 border-[#3f3f3f] rounded-l-full px-4 text-base text-white outline-none focus:border-[#065fd4]" 
        placeholder="Paste YouTube video URL here..."
        value={videoUrl}
        onChange={(e) => setVideoUrl(e.target.value)}
        onKeyDown={(e) => {          // 👈 added
          if (e.key === "Enter") {
            handleLoadVideo();       // 👈 call search when pressing Enter
          }
        }}
      />
      <button 
        disabled={isLoadingVideo}
        className={`w-16 h-full border border-[#3f3f3f] rounded-r-full flex items-center justify-center transition-colors ${
          isLoadingVideo 
            ? 'bg-gray-600 cursor-not-allowed' 
            : 'bg-[#3f3f3f] hover:bg-[#4f4f4f]'
        }`}
        onClick={handleLoadVideo}
      >
        {isLoadingVideo ? (
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <svg 
            className="w-5 h-5 text-white"   // 👈 ensures consistent centering & size
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" />
          </svg>
        )}
      </button>


    </div>
    
    <div className="flex items-center gap-3">
      <input 
        type="password" 
        className="bg-[#121212] border border-[#3f3f3f] rounded-full px-4 py-2 text-sm w-48 outline-none focus:border-[#065fd4]" 
        placeholder="Enter Gemini API Key"
        value={apiKey}
        onChange={(e) => setApiKey(e.target.value)}
      />
      <button 
        className="bg-[#065fd4] text-white border-none rounded-full px-4 py-2 text-sm font-medium cursor-pointer transition-colors hover:bg-[#0856c7]"
        onClick={handleSaveApiKey}
      >
        Save
      </button>
    </div>
  </header>
);

export default Header;