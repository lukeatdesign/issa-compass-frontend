export default function DiffCard({ oldPrompt, newPrompt }) {
    if (!oldPrompt || !newPrompt) return null
  
    return (
      <div className="max-w-2xl mx-auto px-4">
          <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        <div className="border border-[#E8E0D0] rounded-2xl overflow-hidden text-xs"
  style={{ animation: 'fadeUp 0.5s ease forwards' }}>
          
          {/* Header */}
          <div className="bg-[#F5F0E8] px-4 py-2 flex items-center gap-2 border-b border-[#E8E0D0]">
            <span className="text-base">🧠</span>
            <span className="font-medium text-[#4A2C1A]">I just learned from this conversation</span>
          </div>
  
          {/* Before */}
          <div className="bg-red-50 px-4 py-3 border-b border-[#E8E0D0]">
            <p className="text-red-400 font-semibold mb-1">Before</p>
            <p className="text-red-700 leading-relaxed line-clamp-3">{oldPrompt}</p>
          </div>
  
          {/* After */}
          <div className="bg-green-50 px-4 py-3">
            <p className="text-green-500 font-semibold mb-1">After</p>
            <p className="text-green-800 leading-relaxed line-clamp-3">{newPrompt}</p>
          </div>
  
        </div>
      </div>
    )
  }


