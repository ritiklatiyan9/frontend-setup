import React from 'react';

const ColonyMap = () => {
  return (
    <div
      className="relative overflow-hidden font-sans"
      style={{
        width: '1460px',
        height: '1370px',
        backgroundColor: '#E8E4D9',
        margin: '0 auto',
      }}
    >
      <div className="absolute inset-0" style={{ top: '80px' }}>
      {/* SVG on TOP (z-50) to perfectly cover the clipped right edge with a clean diagonal line */}
      <svg className="absolute inset-0 pointer-events-none z-50" width="1460" height="1255" style={{ overflow: 'visible' }}>
        <path d="M 37.5 38 L 1393 -22 L 1118 1227.5 L 37.5 1227.5 Z" fill="none" stroke="#5A5A5A" strokeWidth="25" strokeLinejoin="round" />
      </svg>

      {/* PERIMETER TREES */}
      <div className="absolute inset-0 z-40 pointer-events-none">
          {Array.from({ length: 23 }).map((_, i) => (
            <div key={`top-tree-${i}`} className="absolute w-7 h-7 bg-[#2D5016] rounded-full shadow-lg border border-[#1A2E0F]" style={{ left: `${25 + i * 60}px`, top: `${2 - i * 2.6}px` }} />
          ))}
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={`left-tree-${i}`} className="absolute w-7 h-7 bg-[#2D5016] rounded-full shadow-lg border border-[#1A2E0F]" style={{ left: '-10px', top: `${60 + i * 58}px` }} />
          ))}
          {Array.from({ length: 21 }).map((_, i) => {
            const topY = 60 + i * 58;
            const leftX = 1393 - (topY * 0.22);
            return (
              <div key={`right-tree-${i}`} className="absolute w-7 h-7 bg-[#2D5016] rounded-full shadow-lg border border-[#1A2E0F]" style={{ left: `${leftX + 22}px`, top: `${topY - 10}px` }} />
            );
          })}
          {/* BOTTOM TREES ALONG PROPERTY LINE */}
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={`bottom-tree-${i}`} className="absolute w-7 h-7 bg-[#2D5016] rounded-full shadow-lg border border-[#1A2E0F]" style={{ left: `${40 + i * 60}px`, top: '1242px' }} />
          ))}
      </div>

      {/* ================= CENTRAL ELEMENTS ================= */}
      {/* 40' Vertical Road. 
          Changed z-index to 30 so it cuts horizontal roads. Added solid borders to cleanly separate intersections! */}
      <div className="absolute bg-[#4A4A4A] center-road-mask flex flex-col items-center z-30 border-x border-[#333]" style={{ left: '650px', top: '15px', width: '40px', height: '1215px' }}>
        <div className="absolute inset-0 flex flex-col items-center justify-start overflow-hidden pt-8 pb-4" style={{ gap: '22px' }}>
          {Array.from({ length: 45 }).map((_, i) => (
            <div key={`tree-${i}`} className="w-3.5 h-3.5 bg-[#4CAF50] rounded-full flex items-center justify-center shadow-sm">
              <div className="w-1.5 h-1.5 bg-[#8FBC8F] rounded-full opacity-60" />
            </div>
          ))}
        </div>
        <div className="absolute" style={{ top: '135px', backgroundColor: '#4A4A4A', padding: '10px 0' }}>
          <span className="text-white/90 text-[11px] font-bold z-10 py-1 uppercase block" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', letterSpacing: '4px' }}>
            ROAD 40'-0" WD
          </span>
        </div>
        <div className="absolute" style={{ top: '650px', backgroundColor: '#4A4A4A', padding: '10px 0' }}>
          <span className="text-white/90 text-[11px] font-bold z-10 py-1 uppercase block" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', letterSpacing: '4px' }}>
            ROAD 40'-0" WD
          </span>
        </div>
        <div className="absolute" style={{ top: '950px', backgroundColor: '#4A4A4A', padding: '10px 0' }}>
          <span className="text-white/90 text-[11px] font-bold z-10 py-1 uppercase block" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', letterSpacing: '4px' }}>
            ROAD 40'-0" WD
          </span>
        </div>
      </div>

      {/* Roundabout - Anchored accurately at intersection (Center: X=670 Y=532.5) -> elevated to z-40 so it stays above the vertical road */}
      <div className="absolute z-40 transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none" style={{ left: '670px', top: '532.5px', width: '220px', height: '220px' }}>
        
        {/* Main Circular Road (Seamless blend with roads) */}
        <div className="absolute inset-0 rounded-full bg-[#4A4A4A] flex items-center justify-center overflow-hidden">
          {/* Inner road dashed crossing lines */}
          <div className="absolute w-[220px] h-[2px] bg-transparent border-t-[3px] border-dashed border-[#FFF] opacity-50" style={{ top: '109px' }} />
          <div className="absolute h-[220px] w-[2px] bg-transparent border-l-[3px] border-dashed border-[#FFF] opacity-50" style={{ left: '109px' }} />
        </div>

        {/* 16 Pink Perimeter Dots */}
        {Array.from({ length: 20 }).map((_, i) => {
          if (i % 5 === 0) return null; // Skip exact road entrances (0, 90, 180, 270)
          const angle = i * 18;
          const rad = (angle * Math.PI) / 180;
          const r = 106; // radius slightly inside the 110px circle rim
          const cx = 110; 
          const cy = 110; 
          const px = cx + r * Math.cos(rad) - 5;
          const py = cy + r * Math.sin(rad) - 5;
          return (
            <div key={`dot-${i}`} className="absolute w-[10px] h-[10px] bg-[#e6a8a8] border border-[#a66a6a] rounded-full shadow-sm z-30" style={{ left: `${px}px`, top: `${py}px` }} />
          );
        })}

        {/* Central Island Background (Dark Green) */}
        <div className="rounded-full bg-[#4CA049] flex items-center justify-center relative border-[3px] border-white shadow-xl z-30 overflow-hidden" style={{ width: '85px', height: '85px' }}>
          
          {/* Decorative grass texture */}
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(#1A3B08 1.5px, transparent 1.5px)', backgroundSize: '8px 8px' }} />

          {/* Interlocking green decorative chain */}
          <div className="absolute inset-0 flex items-center justify-center">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={`ring-${i}`} className="absolute w-[18px] h-[18px] border-[4px] border-[#2c8f30] rounded-full opacity-90" style={{ transform: `rotate(${i * 30}deg) translateY(-22px)` }} />
            ))}
          </div>

          {/* Center Dark Grey Hub */}
          <div className="rounded-full bg-[#4A4A4A] flex items-center justify-center relative z-40 border-[2px] border-[#333] shadow-inner" style={{ width: '32px', height: '32px' }}>
            <div className="w-[14px] h-[14px] bg-[#111] rounded-full shadow-lg relative flex items-center justify-center overflow-hidden border border-[#000]">
                <div className="absolute bg-[#555] w-[5px] h-[6px] rounded-full top-1 left-1" />
            </div>
          </div>
        </div>

      </div>


      {/* ================= LEFT SIDE LAYOUT ================= */}
      <div className="absolute flex flex-col z-20" style={{ left: '50px', top: '50px', width: '600px' }}>
        
        {/* L1: Cream Row */}
        <div className="grid w-full bg-[#F5E6C8] border-b-2 border-[#6B5B45]" style={{ height: '107px', marginTop: '-27px', clipPath: 'polygon(0 27px, 100% 0, 100% 100%, 0 100%)', gridTemplateColumns: 'repeat(12, 1fr) 84px' }}>
          {['17','18','19','20','21','22','23','24','25','26','27','28'].map((num, i) => (
            <div key={`l1-${i}`} className="border-r border-[#6B5B45] relative flex items-center justify-center box-border">
              <span className="-rotate-90 text-[10px] font-bold text-[#A32A2A]">C-{num}</span>
              <span className="absolute bottom-[2px] right-[2px] text-[6px] text-gray-500 font-bold">25'</span>
            </div>
          ))}
          <div className="relative flex flex-col items-center justify-center bg-[#E1D1A6] border-r border-[#6B5B45] box-border">
            <span className="text-[14px] font-bold text-[#A32A2A]">C.30</span>
            <span className="absolute bottom-[2px] right-[2px] text-[6px] text-gray-500 font-bold">45'</span>
          </div>
        </div>

        {/* L Road 1: 25' (H: 25px) */}
        <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '25px' }}>
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t border-dashed border-[#FFF] opacity-30" />
          <span className="relative z-10 text-white/90 text-[9px] font-bold tracking-[6px] px-2 bg-[#4A4A4A] rounded">ROAD 25'-0" WD.</span>
        </div>

        {/* L2: Cream Row (H: 80px)  */}
        <div className="grid w-full bg-[#F5E6C8] border-y-2 border-[#6B5B45]" style={{ height: '80px', gridTemplateColumns: 'repeat(11, 1fr) 84px' }}>
          {['3','4','1','5','5','6','4','4','4','4','4'].map((num, i) => (
            <div key={`l2-${i}`} className="border-r border-[#6B5B45] relative flex items-center justify-center box-border">
              <span className="-rotate-90 text-[10px] font-bold text-[#A32A2A]">C-{num}</span>
              <span className="absolute top-[2px] right-[2px] text-[6px] text-gray-500 font-bold">25'</span>
            </div>
          ))}
          <div className="relative flex flex-col items-center justify-center bg-[#E1D1A6] border-r border-[#6B5B45] box-border">
            <span className="text-[14px] font-bold text-[#A32A2A]">C.40</span>
            <span className="absolute bottom-[2px] right-[2px] text-[6px] text-gray-500 font-bold">45'</span>
          </div>
        </div>

        {/* L3: Blue Row 1 (H: 85px)  */}
        <div className="grid w-full bg-[#5C97D9] border-b-2 border-[#2C5F8E]" style={{ height: '85px', gridTemplateColumns: 'repeat(8, 1fr) 110px' }}>
          {['B-55','B-57','B-57','B-50','B-50','B-50','B-60','B-61'].map((txt, i) => (
            <div key={`l3-${i}`} className="border-r border-[#2C5F8E] relative flex items-center justify-center box-border">
              <span className="text-[11px] font-bold text-[#8B1A1A]">{txt}</span>
              <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
            </div>
          ))}
          <div className="relative flex items-center justify-center bg-[#4B85C4] border-r border-[#2C5F8E] box-border">
            <span className="text-[14px] font-bold text-[#8B1A1A]">B-62</span>
            <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
          </div>
        </div>

        {/* L Road 2: 25' (H: 25px) */}
        <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '25px' }}>
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t border-dashed border-[#FFF] opacity-30" />
          <span className="relative z-10 text-white/90 text-[9px] font-bold tracking-[6px] px-2 bg-[#4A4A4A] rounded">ROAD 25'-0" WD.</span>
        </div>

        {/* L4: Blue Row 2 (H: 85px) */}
        <div className="grid w-full bg-[#5C97D9] border-y-2 border-[#2C5F8E]" style={{ height: '85px', gridTemplateColumns: 'repeat(8, 1fr) 110px' }}>
          {['B-59','B-92','B-32','B-31','B-59','B-50','B-99','B-89'].map((txt, i) => (
            <div key={`l4-${i}`} className="border-r border-[#2C5F8E] relative flex items-center justify-center box-border">
              <span className="text-[11px] font-bold text-[#8B1A1A]">{txt}</span>
              <span className="absolute top-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
            </div>
          ))}
          <div className="relative flex items-center justify-center bg-[#4B85C4] border-r border-[#2C5F8E] box-border">
            <span className="text-[14px] font-bold text-[#8B1A1A]">B-86</span>
            <span className="absolute top-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
          </div>
        </div>

        {/* L5: Blue Row 3 +  (H: 85px)  */}
        <div className="grid w-full bg-[#5C97D9] border-b-2 border-[#2C5F8E]" style={{ height: '85px', gridTemplateColumns: 'repeat(8, 1fr) 140px' }}>
          {['B-54','B-07','B-11','B-22','B-64','B-64','B-85','B-90'].map((txt, i) => (
            <div key={`l5-${i}`} className="border-r border-[#2C5F8E] relative flex items-center justify-center box-border">
              <span className="text-[11px] font-bold text-[#8B1A1A]">{txt}</span>
              <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
            </div>
          ))}
          <div className="bg-[#7BBA49] border-t border-l border-[#38641C] relative overflow-hidden flex items-center justify-center shadow-inner box-border" style={{ borderBottomRightRadius: '90px' }}>
             <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#1A3B08 1.5px, transparent 1.5px)', backgroundSize: '10px 10px' }} />
             <span className="text-[#38641C] font-bold tracking-widest relative z-10 text-[14px]"></span>
          </div>
        </div>

        {/* L Road 3 (Roundabout Road): 35' (H: 35px) */}
        <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '35px' }}>
          <div className="absolute left-0 right-[80px] top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
          <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 35'-0" WD.</span>
        </div>

        {/* L6: Blue Row 4 +  (H: 85px) */}
        <div className="grid w-full bg-[#5C97D9] border-y-2 border-[#2C5F8E]" style={{ height: '85px', gridTemplateColumns: 'repeat(8, 1fr) 140px' }}>
          {['B-17','B-37','B-33','B-47','B-35','B-35','B-15','B-30'].map((txt, i) => (
            <div key={`l6-${i}`} className="border-r border-[#2C5F8E] relative flex items-center justify-center box-border">
              <span className="text-[11px] font-bold text-[#8B1A1A]">{txt}</span>
              <span className="absolute top-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
            </div>
          ))}
           <div className="bg-[#7BBA49] border-b border-l border-[#38641C] relative overflow-hidden flex items-center justify-center shadow-inner box-border" style={{ borderTopRightRadius: '90px' }}>
             <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#1A3B08 1.5px, transparent 1.5px)', backgroundSize: '10px 10px' }} />
             <span className="text-[#38641C] font-bold tracking-widest relative z-10 text-[14px]"></span>
          </div>
        </div>

        {/* L7: Blue Row 5 (H: 85px) */}
        <div className="grid w-full bg-[#5C97D9] border-b-2 border-[#2C5F8E]" style={{ height: '85px', gridTemplateColumns: 'repeat(8, 1fr) 110px' }}>
          {['B-21','B-27','B-27','B-22','B-23','B-28','B-30','B-30'].map((txt, i) => (
            <div key={`l7-${i}`} className="border-r border-[#2C5F8E] relative flex items-center justify-center box-border">
              <span className="text-[11px] font-bold text-[#8B1A1A]">{txt}</span>
              <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
            </div>
          ))}
          <div className="relative flex items-center justify-center bg-[#4B85C4] border-r border-[#2C5F8E] box-border">
            <span className="text-[14px] font-bold text-[#8B1A1A]">B-32</span>
            <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
          </div>
        </div>

        {/* L Road 4: 35' (H: 35px) */}
        <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '35px' }}>
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
          <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 35'-0" WD.</span>
        </div>

        {/* L8: Blue Row 6 (H: 85px) */}
        <div className="grid w-full bg-[#5C97D9] border-b-2 border-[#2C5F8E]" style={{ height: '85px', gridTemplateColumns: 'repeat(8, 1fr) 110px' }}>
          {['B-14','B-22','B-22','B-23','B-20','B-18','B-16','B-16'].map((txt, i) => (
            <div key={`l8-${i}`} className="border-r border-[#2C5F8E] relative flex items-center justify-center box-border">
              <span className="text-[11px] font-bold text-[#8B1A1A]">{txt}</span>
              <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
            </div>
          ))}
          <div className="relative flex items-center justify-center bg-[#4B85C4] border-r border-[#2C5F8E] box-border">
            <span className="text-[14px] font-bold text-[#8B1A1A]">B-27</span>
            <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
          </div>
        </div>

        {/* L9: Blue Row 7 (H: 85px) */}
        <div className="grid w-full bg-[#5C97D9] border-y-2 border-[#2C5F8E]" style={{ height: '85px', gridTemplateColumns: 'repeat(8, 1fr) 110px' }}>
          {['B-9','B-15','B-11','B-12','B-12','B-13','B-14','B-16'].map((txt, i) => (
            <div key={`l9-${i}`} className="border-r border-[#2C5F8E] relative flex items-center justify-center box-border">
              <span className="text-[11px] font-bold text-[#8B1A1A]">{txt}</span>
              <span className="absolute top-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
            </div>
          ))}
          <div className="relative flex items-center justify-center bg-[#4B85C4] border-r border-[#2C5F8E] box-border">
            <span className="text-[14px] font-bold text-[#8B1A1A]">B-22</span>
            <span className="absolute top-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
          </div>
        </div>

        {/* L Road 5: 25' (H: 25px) */}
        <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '25px' }}>
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t border-dashed border-[#FFF] opacity-30" />
          <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[6px] bg-[#4A4A4A] px-4 rounded">ROAD 25'-0" WD.</span>
        </div>

        {/* L10: Blue Row 8 (H: 85px) */}
        <div className="grid w-full bg-[#5C97D9] border-b-2 border-[#2C5F8E]" style={{ height: '85px', gridTemplateColumns: 'repeat(8, 1fr) 110px' }}>
          {['B-17','B-55','B-31','B-63','B-30','B-30','B-30','B-30'].map((txt, i) => (
            <div key={`l10-${i}`} className="border-r border-[#2C5F8E] relative flex items-center justify-center box-border">
              <span className="text-[11px] font-bold text-[#8B1A1A]">{txt}</span>
              <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">25'</span>
            </div>
          ))}
          <div className="relative flex items-center justify-center bg-[#4B85C4] border-r border-[#2C5F8E] box-border">
            <span className="text-[14px] font-bold text-[#8B1A1A]">B-31</span>
            <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#222] font-bold">45'</span>
          </div>
        </div>

        {/* L11: Pink Row + Left  (H: 85px) */}
        <div className="flex w-full bg-[#E090B8] border-y-2 border-[#A3527C]" style={{ height: '85px' }}>
          <div className="bg-[#7BBA49] border-r-2 border-[#38641C] relative flex items-center justify-center box-border w-[80px] shrink-0">
             <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#1A3B08 1.5px, transparent 1.5px)', backgroundSize: '10px 10px' }} />
             <span className="text-[#38641C] font-bold tracking-widest relative z-10 text-[12px] -rotate-90"></span>
          </div>
          <div className="flex-1 grid" style={{ gridTemplateColumns: 'repeat(17, 1fr)' }}>
            {Array.from({length: 17}).map((_, i) => (
              <div key={`l11-${i}`} className="border-r border-[#A3527C] relative flex items-center justify-center box-border">
                <span className="-rotate-90 text-[10px] font-bold text-[#7a2650]">ED</span>
              </div>
            ))}
          </div>
        </div>

        {/* L Road 6: 25' (H: 25px) */}
        <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '25px' }}>
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-30" />
          <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 25'-0" WD.</span>
        </div>

      </div>


      {/* ================= RIGHT SIDE LAYOUT (X: 690, Width: 730px) ================= */}
      <div
        className="absolute z-20"
        style={{
          left: '690px',
          top: '50px',
          width: '730px',
          height: '1165px',
          clipPath: 'polygon(0px -100px, 709px -100px, 431px 1165px, 0px 1165px)',
          WebkitClipPath: 'polygon(0px -100px, 709px -100px, 431px 1165px, 0px 1165px)'
        }}
      >
        <div className="flex flex-col w-full absolute top-0 left-0">

          {/* R1: Cream Row */}
          <div className="grid w-full bg-[#F5E6C8] border-b-2 border-[#6B5B45]" style={{ height: '140px', marginTop: '-60px', clipPath: 'polygon(0 31px, 100% 0, 100% 100%, 0 100%)', gridTemplateColumns: '70px repeat(13, 1fr) minmax(40px, 200px)' }}>
            <div className="border-l border-r border-[#6B5B45] relative flex items-center justify-center bg-[#E1D1A6] box-border">
              <span className="text-[13px] font-bold text-[#A32A2A]">C.31</span>
              <span className="absolute bottom-[2px] right-[2px] text-[6px] text-gray-500 font-bold">45'</span>
            </div>
            {['3.3','3.11','3.3','3.3','4.3','5.5','5.3','3.5','5.18','3.8','3.33','3.38','3.3'].map((txt, i) => (
              <div key={`r1-${i}`} className="border-r border-[#6B5B45] relative flex items-center justify-center box-border">
                <span className="-rotate-90 text-[10px] font-bold text-[#111]">{txt}</span>
                <span className="absolute bottom-[2px] right-[2px] text-[6px] text-gray-500 font-bold">25'</span>
              </div>
            ))}
            <div className="relative flex items-center justify-start pl-2 overflow-hidden box-border border-r border-[#6B5B45]">
              <span className="text-[13px] font-bold text-[#A32A2A]">C.33</span>
            </div>
          </div>

          {/* R Road 1: 25' */}
          <div className="w-full bg-[#4A4A4A] border-y border-[#333] z-20" style={{ height: '25px', display: 'flex', alignItems: 'center', paddingLeft: '200px' }}>
            <span className="text-white/90 text-[9px] font-bold tracking-[6px]">ROAD 25'-0" WD.</span>
          </div>

          {/* R2: Cream Row (H: 80px) */}
          <div className="grid w-full bg-[#F5E6C8] border-y-2 border-[#6B5B45]" style={{ height: '80px', gridTemplateColumns: '70px repeat(12, 1fr) minmax(60px, 200px)' }}>
            <div className="border-l border-r border-[#6B5B45] relative flex items-center justify-center bg-[#E1D1A6] box-border">
              <span className="text-[13px] font-bold text-[#1F4E63]">C-44</span>
              <span className="absolute top-[2px] right-[2px] text-[6px] text-gray-500 font-bold">45'</span>
            </div>
            {['A-41','A-33','A-35','Q-43','Q-37','C-39','C-37','C-39','C-44','C-33','C-35','C-44'].map((txt, i) => (
              <div key={`r2-${i}`} className="border-r border-[#6B5B45] relative flex items-center justify-center box-border">
                <span className="-rotate-90 text-[9px] font-bold text-[#1F4E63]">{txt}</span>
                <span className="absolute top-[2px] right-[2px] text-[6px] text-gray-500 font-bold">25'</span>
              </div>
            ))}
            <div className="relative flex items-center justify-start pl-2 overflow-hidden box-border border-r border-[#6B5B45]">
              <span className="text-[13px] font-bold text-[#1F4E63]">C-33</span>
            </div>
          </div>

          {/* R3: Yellow Row 1 (H: 85px) */}
          <div className="grid w-full bg-black border-b-2 border-[#C9A227]" style={{ height: '80px', gridTemplateColumns: '70px repeat(11, 1fr) minmax(80px, 200px)' }}>
            <div className="border-l border-r border-[#D9B237] relative flex items-center justify-center bg-black box-border">
              <span className="text-[13px] font-bold text-[#A32A2A]">A-31</span>
              <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">45'</span>
            </div>
            {['A-31','A-55','A-35','A-36','A-36','A-59','A-59','A-31','A-53','A-36','A-32'].map((txt, i) => (
              <div key={`r3-${i}`} className="border-r border-[#D9B237] relative flex items-center justify-center box-border">
                <span className="text-[10px] font-bold text-[#A32A2A]">{txt}</span>
                <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
              </div>
            ))}
            <div className="border-r border-[#D9B237] box-border pl-2 flex items-center">
              <span className="text-[10px] font-bold text-[#A32A2A]">A-29</span>
            </div>
          </div>

          {/* R Road 2: 35' */}
          <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '35px' }}>
            <div className="absolute left-[80px] right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
            <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 35'-0" WD.</span>
          </div>

          {/* R4: Yellow Row 2 (H: 85px) */}
          <div className="grid w-full bg-[#FFDE28] border-y-2 border-[#C9A227]" style={{ height: '85px', gridTemplateColumns: '70px repeat(10, 1fr) minmax(100px, 200px)' }}>
            <div className="border-l border-r border-[#D9B237] relative flex items-center justify-center bg-[#E5C317] box-border">
              <span className="text-[13px] font-bold text-[#1F4E63]">A-51</span>
              <span className="absolute top-[2px] right-[2px] text-[6px] text-[#444] font-bold">45'</span>
            </div>
            {['A-52','A-52','A-55','A-56','A-56','A-32','A-66','A-37','A-66','A-65'].map((txt, i) => (
              <div key={`r4-${i}`} className="border-r border-[#D9B237] relative flex items-center justify-center box-border">
                <span className="text-[10px] font-bold text-[#1F4E63]">{txt}</span>
                <span className="absolute top-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
              </div>
            ))}
            <div className="border-r border-[#D9B237] box-border pl-2 flex items-center">
               <span className="text-[10px] font-bold text-[#1F4E63]">A-63</span>
            </div>
          </div>

          {/* NO ROAD underneath this in new spec! It connects directly to the Roundabout Road, then R5 */}
          {/* We'll preserve the layout and insert the new Yellow rows at the bottom properly matching the visual! */}

          {/* R5: Yellow Row 3 +  (H: 85px) */}
          <div className="grid w-full bg-black border-b-2 border-[#C9A227]" style={{ height: '85px', gridTemplateColumns: '140px repeat(11, 1fr) minmax(80px, 200px)' }}>
            {/* Top-Right  */}
            <div className="border-l bg-[#7BBA49] border-t border-r border-[#38641C] relative overflow-hidden flex items-center justify-center shadow-inner box-border" style={{ borderBottomLeftRadius: '90px' }}>
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#1A3B08 1.5px, transparent 1.5px)', backgroundSize: '10px 10px' }} />
              <span className="text-[#38641C] font-bold tracking-widest relative z-10 text-[14px]"></span>
            </div>
            {['A-36','A-37','A-33','A-33','A-38','A-38','A-33','A-38','A-38','A-38','A-35'].map((txt, i) => (
              <div key={`r5-${i}`} className="border-r border-[#D9B237] relative flex items-center justify-center box-border">
                <span className="text-[10px] font-bold text-[#1F4E63]">{txt}</span>
                <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
              </div>
            ))}
            <div className="border-r border-[#D9B237] box-border pl-2 flex items-center">
              <span className="text-[10px] font-bold text-[#1F4E63]">A-32</span>
            </div>
          </div>

          {/* R Road 2.5 (Roundabout Road Right): 30' */}
          <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '30px' }}>
            <div className="absolute left-[50px] right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
            <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 30'-0" WD.</span>
          </div>

          {/* R6: Yellow Row 4 +  (H: 85px) */}
          <div className="grid w-full bg-[#FFDE28] border-b-2 border-[#C9A227]" style={{ height: '85px', gridTemplateColumns: '140px repeat(9, 1fr) minmax(80px, 200px)' }}>
             {/* Bottom-Right  */}
             <div className="border-l bg-[#7BBA49] border-b border-r border-[#38641C] relative overflow-hidden flex items-center justify-center shadow-inner box-border" style={{ borderTopLeftRadius: '90px' }}>
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#1A3B08 1.5px, transparent 1.5px)', backgroundSize: '10px 10px' }} />
              <span className="text-[#38641C] font-bold tracking-widest relative z-10 text-[14px]"></span>
            </div>
            {['A-35','A-33','A-35','A-35','A-33','A-32','A-35','A-37','A-35'].map((txt, i) => (
              <div key={`r6-${i}`} className="border-r border-[#D9B237] relative flex items-center justify-center box-border">
                <span className="text-[10px] font-bold text-[#1F4E63]">{txt}</span>
                <span className="absolute top-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
              </div>
            ))}
            <div className="border-r border-[#D9B237] box-border pl-2 flex items-center">
              <span className="text-[10px] font-bold text-[#1F4E63]">A-33</span>
            </div>
          </div>

          {/* R7: Yellow Row 5 (H: 85px) */}
          <div className="grid w-full bg-[#FFDE28] border-b-2 border-[#C9A227]" style={{ height: '85px', gridTemplateColumns: '70px repeat(9, 1fr) minmax(130px, 300px)' }}>
            <div className="border-l border-r border-[#D9B237] relative flex items-center justify-center bg-[#E5C317] box-border">
              <span className="text-[13px] font-bold text-[#A32A2A]">A-21</span>
              <span className="absolute top-[2px] right-[2px] text-[6px] text-[#444] font-bold">45'</span>
            </div>
            {['A-32','A-23','A-24','A-24','A-26','A-24','A-28','A-24','A-28'].map((txt, i) => (
              <div key={`r7-${i}`} className="border-r border-[#D9B237] relative flex items-center justify-center box-border">
                <span className="text-[10px] font-bold text-[#A32A2A]">{txt}</span>
                <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
              </div>
            ))}
             <div className="border-r border-[#D9B237] box-border pl-2 flex items-center">
               <span className="text-[10px] font-bold text-[#A32A2A]">A-27</span>
             </div>
          </div>

          {/* R Road 3: 30' */}
          <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '30px' }}>
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
            <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 30'-0" WD.</span>
          </div>

          {/* R8: Yellow Row 6 (H: 85px) */}
          <div className="grid w-full bg-[#FFDE28] border-b-2 border-[#C9A227]" style={{ height: '85px', gridTemplateColumns: '70px repeat(8, 1fr) minmax(140px, 300px)' }}>
            <div className="border-l border-r border-[#D9B237] relative flex items-center justify-center bg-[#E5C317] box-border">
              <span className="text-[13px] font-bold text-[#A32A2A]">A-22</span>
              <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">45'</span>
            </div>
            {['A-23','A-34','A-19','A-27','A-35','A-25','A-35','A-34'].map((txt, i) => (
              <div key={`r8-${i}`} className="border-r border-[#D9B237] relative flex items-center justify-center box-border">
                <span className="text-[10px] font-bold text-[#A32A2A]">{txt}</span>
                <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
              </div>
            ))}
             <div className="border-r border-[#D9B237] box-border pl-2 flex items-center">
               <span className="text-[10px] font-bold text-[#A32A2A]">A-33</span>
             </div>
          </div>

          {/* R9: Yellow Row 7 (H: 85px) */}
          <div className="grid w-full bg-[#FFDE28] border-y-2 border-[#C9A227]" style={{ height: '85px', gridTemplateColumns: '70px repeat(8, 1fr) minmax(160px, 300px)' }}>
            <div className="border-l border-r border-[#D9B237] relative flex items-center justify-center bg-[#E5C317] box-border">
              <span className="text-[13px] font-bold text-[#A32A2A]">A-7</span>
              <span className="absolute top-[2px] right-[2px] text-[6px] text-[#444] font-bold">45'</span>
            </div>
            {['A-37','A-8','A-16','A-36','A-11','A-22','A-33','A-14'].map((txt, i) => (
              <div key={`r9-${i}`} className="border-r border-[#D9B237] relative flex items-center justify-center box-border">
                <span className="text-[10px] font-bold text-[#A32A2A]">{txt}</span>
                <span className="absolute top-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
              </div>
            ))}
             <div className="border-r border-[#D9B237] box-border pl-2 flex items-center">
               <span className="text-[10px] font-bold text-[#A32A2A]">A-24</span>
             </div>
          </div>

          {/* R Road 4: 30' */}
          <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '30px' }}>
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#FFF] opacity-40" />
            <span className="relative z-10 text-white/90 text-[10px] font-bold tracking-[8px] bg-[#4A4A4A] px-4 rounded">ROAD 30'-0" WD.</span>
          </div>

          {/* R10: Yellow Row 8 (H: 85px) */}
          <div className="grid w-full bg-[#FFDE28] border-b-2 border-[#C9A227]" style={{ height: '85px', gridTemplateColumns: '70px repeat(9, 1fr) minmax(190px, 300px)' }}>
            <div className="border-l border-r border-[#D9B237] relative flex items-center justify-center bg-[#E5C317] box-border">
              <span className="text-[13px] font-bold text-[#A32A2A]">A-6</span>
              <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">45'</span>
            </div>
            {['A-37','A-37','A-34','A-35','A-35','A-23','A-35','A-23','A-33'].map((txt, i) => (
              <div key={`r10-${i}`} className="border-r border-[#D9B237] relative flex items-center justify-center box-border">
                <span className="text-[10px] font-bold text-[#A32A2A]">{txt}</span>
                <span className="absolute bottom-[2px] right-[2px] text-[6px] text-[#444] font-bold">25'</span>
              </div>
            ))}
             <div className="border-r border-[#D9B237] box-border pl-2 flex items-center">
               <span className="text-[10px] font-bold text-[#A32A2A]">A-36</span>
             </div>
          </div>

          {/* R11: Pink Row (H: 85px) */}
          <div className="flex w-full bg-[#E090B8] border-y-2 border-[#A3527C]" style={{ height: '85px' }}>
            <div className="flex-1 grid" style={{ gridTemplateColumns: 'repeat(19, 1fr) minmax(80px, 300px)' }}>
              {Array.from({length: 19}).map((_, i) => (
                <div key={`r11-${i}`} className="border-r border-[#A3527C] relative flex items-center justify-center box-border bg-[#E090B8]">
                  <span className="-rotate-90 text-[10px] font-bold text-[#7a2650]">ED</span>
                </div>
              ))}
              <div className="border-r border-[#A3527C] box-border bg-[#c4719a]">
              </div>
            </div>
          </div>

          {/* R Road 5: 25' */}
          <div className="w-full bg-[#4A4A4A] flex items-center justify-center border-y border-[#333] z-20 relative" style={{ height: '25px' }}>
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t border-dashed border-[#FFF] opacity-30" />
            <span className="relative z-10 text-white/90 text-[9px] font-bold tracking-[6px] bg-[#4A4A4A] px-2 rounded">ROAD 25'-0" WD.</span>
          </div>

          <div className="w-full" style={{ height: '25px', backgroundColor: '#E8E4D9' }} />

        </div>
      </div>
      </div>

    </div>
  );
};

export default ColonyMap;
