const Footer = () => (
  <footer className="text-center p-2 bg-gray-900 border-t border-gray-700 text-gray-400 text-sm">
    <div className="flex items-center justify-center gap-2">
      Powered by 
      <span className="bg-gradient-to-r from-blue-500 to-green-500 text-white px-2 py-1 rounded-xl text-xs font-medium">
        GEMINI API
      </span>
      <span>&</span>
      <span className="bg-gradient-to-r from-red-600 to-red-400 text-white px-2 py-1 rounded-xl text-xs font-medium shadow-lg shadow-red-500/30">
  YOUTUBE API
</span>
    </div>
  </footer>
);

export default Footer;
