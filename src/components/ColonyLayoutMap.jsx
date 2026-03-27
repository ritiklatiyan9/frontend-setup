import React from 'react';

// Reusable Plot Component
const Plot = ({ 
  id, 
  width, 
  height, 
  left, 
  clipPath, 
  topLabel = '', 
  bottomLabel = '', 
  leftLabel = '', 
  rightLabel = '', 
  isLeftGroup = false
}) => {
  return (
    <div 
      className="absolute bottom-0 border border-gray-400 bg-[#f4ebd0] flex flex-col items-center justify-center p-1"
      style={{
        width: `${width}%`,
        height: `${height}%`,
        left: `${left}%`,
        clipPath: clipPath || 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
      }}
    >
      <div className="absolute inset-0 flex flex-col pt-2 pb-1 px-1 justify-between text-[0.5rem] sm:text-xs">
        {/* Top Dimension */}
        {topLabel && <div className="text-center w-full truncate">{topLabel}</div>}
        
        {/* Middle section with side dimensions and ID */}
        <div className="flex flex-1 justify-between items-center relative w-full">
          {leftLabel && (
            <div className={`absolute -left-1 sm:left-1 ${isLeftGroup ? '' : '-rotate-90'} whitespace-nowrap`}>
              {leftLabel}
            </div>
          )}
          
          <div className="flex-1 text-center font-bold text-sm sm:text-lg text-gray-800 z-10">
            {id}
          </div>
          
          {rightLabel && (
            <div className="absolute -right-3 origin-left -rotate-90 whitespace-nowrap hidden sm:block">
              {rightLabel}
            </div>
          )}
        </div>
        
        {/* Bottom Dimension */}
        {bottomLabel && <div className="text-center w-full">{bottomLabel}</div>}
      </div>
    </div>
  );
};

// Tree Component
const Tree = ({ top, left }) => (
  <div 
    className="absolute w-4 h-4 sm:w-8 sm:h-8 rounded-full bg-green-700 shadow-md border border-green-900 opacity-90"
    style={{ top: `${top}%`, left: `${left}%` }}
  />
);

export default function ColonyLayoutMap() {
  // Trees placed along the top layout
  const trees = Array.from({ length: 25 }).map((_, i) => ({
    left: i * 4,
    top: Math.max(0, 15 - (i * 0.5)), // Slanting upwards
  }));

  return (
    <div className="w-full max-w-7xl mx-auto p-4 overflow-hidden">
      <div className="relative w-full aspect-[2.5/1] bg-gray-100 border-2 border-slate-300 shadow-lg mt-8 mb-4">
        
        {/* Title / Headers */}
        <div className="absolute top-2 w-full text-center z-20 font-bold text-gray-800 text-sm sm:text-xl md:text-2xl">
          DEFENCE GARDEN SHAMLI
        </div>
        
        {/* TREES - Placed along boundaries */}
        {trees.map((t, idx) => (
          <Tree key={idx} left={t.left} top={t.top} />
        ))}

        {/* TOP CHAKROAD STRIP */}
        <div 
          className="absolute text-gray-600 font-semibold tracking-widest text-xs sm:text-base flex items-center justify-center transform -rotate-2 origin-left"
          style={{
            top: '25%', left: '10%', width: '80%', height: '8%', borderTop: '1px solid #a0a0a0'
          }}
        >
          CHAKROAD
        </div>

        {/* BOTTOM HORIZONTAL ROAD */}
        <div 
          className="absolute bottom-[5%] left-0 w-full h-[15%] bg-slate-700 flex items-center justify-evenly text-white font-bold text-xs sm:text-base tracking-widest"
        >
          <span>ROAD 25'-0" WD.</span>
          <span>ROAD 25'-0" WD.</span>
        </div>

        {/* VERTICAL ROAD */}
        <div 
          className="absolute bottom-0 left-[35%] w-[8%] h-[55%] bg-slate-700 z-10 shadow-inner"
        >
           {/* Trees in road divider if needed (represented by dots mapping) */}
          <div className="absolute inset-0 flex flex-col justify-center items-center gap-4">
             <div className="w-2 h-2 rounded-full border border-dashed border-white"></div>
             <div className="w-3 h-3 rounded-full bg-green-500"></div>
             <div className="w-2 h-2 rounded-full border border-dashed border-white"></div>
          </div>
        </div>

        {/* PLOTS CONTAINER (Left Block C-10 to C-18) */}
        <div className="absolute bottom-[20%] left-[2%] w-[33%] h-[35%] flex relative overflow-hidden">
           {/* Simplifying the left block pieces to C-18 for the visual */}
           <Plot id="C-17" left={70} width={10} height={70} bottomLabel="22" topLabel="22-1" clipPath="polygon(0 8%, 100% 4%, 100% 100%, 0 100%)" />
           <Plot id="C-18" left={80} width={18} height={80} bottomLabel="45" topLabel="45-1/2" clipPath="polygon(0 15%, 100% 5%, 100% 100%, 0 100%)" />
        </div>

        {/* PLOTS CONTAINER (Right Block C-19 to C-29) - Using precise widths relative to right block */}
        <div className="absolute bottom-[20%] right-[2%] w-[55%] h-[45%]">
          
          <Plot 
            id="C-19" left={0} width={12} height={85} 
            clipPath="polygon(0 10%, 100% 6%, 100% 100%, 0 100%)"
            topLabel="45-1/2" bottomLabel="45" leftLabel="45-5" rightLabel="49"
          />
          <Plot 
            id="C-20" left={12} width={6} height={87} 
            clipPath="polygon(0 6%, 100% 4%, 100% 100%, 0 100%)"
            topLabel="25-1" bottomLabel="25" rightLabel="50-1"
          />
          <Plot 
            id="C-21" left={18} width={6} height={89} 
            clipPath="polygon(0 4%, 100% 2%, 100% 100%, 0 100%)"
            topLabel="25-1" bottomLabel="25" rightLabel="52-1"
          />
          <Plot 
            id="C-22" left={24} width={6} height={91} 
            clipPath="polygon(0 2%, 100% 1%, 100% 100%, 0 100%)"
            topLabel="25-1" bottomLabel="25" rightLabel="54-1"
          />
          <Plot 
            id="C-23" left={30} width={6} height={93} 
            clipPath="polygon(0 2%, 100% 1%, 100% 100%, 0 100%)"
            topLabel="25-1" bottomLabel="25" rightLabel="56-10"
          />
          <Plot 
            id="C-24" left={36} width={6} height={93} 
            clipPath="polygon(0 3%, 100% 1.5%, 100% 100%, 0 100%)"
            topLabel="25-1" bottomLabel="25" rightLabel="58-9"
          />
          <Plot 
            id="C-25" left={42} width={6} height={93} 
            clipPath="polygon(0 4.5%, 100% 3%, 100% 100%, 0 100%)"
            topLabel="25-1" bottomLabel="25" rightLabel="60-9"
          />
          <Plot 
            id="C-26" left={48} width={6} height={93} 
            clipPath="polygon(0 5.5%, 100% 4%, 100% 100%, 0 100%)"
            topLabel="25-1" bottomLabel="25" rightLabel="62-8"
          />
          <Plot 
            id="C-27" left={54} width={6} height={93}
            clipPath="polygon(0 6.5%, 100% 5%, 100% 100%, 0 100%)"
            topLabel="25-1" bottomLabel="25" rightLabel="64-8"
          />
          <Plot 
            id="C-28" left={60} width={8} height={93} 
            clipPath="polygon(0 7.5%, 100% 6%, 100% 100%, 0 100%)"
            topLabel="25-1" bottomLabel="25" rightLabel="66-7"
          />
          
          {/* Large Triangular / Trapezoidal end plot C-29 */}
          <Plot 
            id="C-29" left={68} width={25} height={100} 
            clipPath="polygon(0 7%, 100% 0, 80% 100%, 0 100%)"
            topLabel="58-0" bottomLabel="30-1" rightLabel="78-4"
          />
        </div>
      </div>
    </div>
  );
}
