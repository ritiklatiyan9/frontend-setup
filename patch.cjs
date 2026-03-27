const fs = require('fs');
const file = 'a:/MY_CLIENTS/RiverGreen/Frontend/website/frontend-setup/src/maps/RiverGreenMap.jsx';
let content = fs.readFileSync(file, 'utf8');

// Update lower extension wrapper
content = content.replace(
  `{/* ================= LOWER EXTENSION (ORIGINAL-LIKE) ================= */}\n        <div className="absolute z-[15] overflow-hidden" style={{ left: '60px', top: '1120px', width: '1280px', height: '400px' }}>`,
  `{/* ================= LOWER EXTENSION (ORIGINAL-LIKE) ================= */}\n        <div className="absolute z-[15] overflow-hidden" style={{ left: '60px', top: '1095px', width: '1280px', height: '500px' }}>`
);

// Green area adjustment to close gaps
content = content.replace(
  `style={{ left: '0px', top: '25px', width: '595px', height: '150px' }}>`,
  `style={{ left: '0px', top: '0px', width: '595px', height: '175px' }}>`
);

content = content.replace(/bg-\[\#585c66\]/g, 'bg-[#4A4A4A]');
content = content.replace(/border-\[\#3f434a\]/g, 'border-transparent');
content = content.replace(/border-x-\[2px\] border-transparent/g, '');
content = content.replace(/border-y-\[3px\] border-transparent/g, '');
content = content.replace(/border-y-\[2px\] border-transparent/g, '');
content = content.replace(/border-l-\[3px\] border-b-\[3px\] border-transparent/g, '');
content = content.replace(/border-b-\[3px\] border-transparent/g, '');

fs.writeFileSync(file, content);
console.log('Done!');
