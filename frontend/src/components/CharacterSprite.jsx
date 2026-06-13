const SPRITES = {
  detective: {
    skin: '#F4C5A0', hair: '#3D2B1F', shirt: '#1a3a5c', pants: '#2d3e50',
  },
  femme_fatale: {
    skin: '#F4C5A0', hair: '#1a1a1a', shirt: '#8B0000', pants: '#1a1a1a',
  },
  butler: {
    skin: '#F0D5B8', hair: '#5a4a3a', shirt: '#1a1a2e', pants: '#1a1a2e',
  },
  professor: {
    skin: '#FDDBB5', hair: '#7a7a7a', shirt: '#3a5a3a', pants: '#2a3a2a',
  },
  nobleman: {
    skin: '#F4C5A0', hair: '#8B6914', shirt: '#4a0080', pants: '#2a0050',
  },
  young_student: {
    skin: '#FDDBB5', hair: '#5a3a1a', shirt: '#2a5a8a', pants: '#1a3a5a',
  },
  merchant: {
    skin: '#C68642', hair: '#2a1a0a', shirt: '#8B4513', pants: '#4a2a10',
  },
  doctor: {
    skin: '#F4C5A0', hair: '#3a3a3a', shirt: '#ffffff', pants: '#2a3a4a',
  },
};

export default function CharacterSprite({ style = 'detective', imageUrl, dimmed = false, onClick }) {
  if (imageUrl) {
    return (
      <div
        onClick={onClick}
        style={{
          width: 120, height: 200, cursor: onClick ? 'pointer' : 'default',
          opacity: dimmed ? 0.4 : 1, transition: 'opacity 0.2s',
          borderRadius: 8, overflow: 'hidden',
        }}
      >
        <img
          src={imageUrl} alt="character"
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
        />
      </div>
    );
  }

  const c = SPRITES[style] || SPRITES.detective;
  return (
    <svg
      width="120" height="200" viewBox="0 0 120 200"
      onClick={onClick}
      style={{
        cursor: onClick ? 'pointer' : 'default',
        opacity: dimmed ? 0.4 : 1, transition: 'opacity 0.2s',
      }}
    >
      <ellipse cx="60" cy="55" rx="25" ry="28" fill={c.skin} />
      <path d={`M35 30 Q60 ${style === 'femme_fatale' ? '10' : '20'} 85 30 Q85 55 60 55 Q35 55 35 30z`} fill={c.hair} />
      {style === 'femme_fatale' && <path d="M35 35 Q20 60 25 80 Q35 75 40 65z" fill={c.hair} />}
      {style === 'femme_fatale' && <path d="M85 35 Q100 60 95 80 Q85 75 80 65z" fill={c.hair} />}
      <ellipse cx="50" cy="52" rx="4" ry="5" fill="white" />
      <ellipse cx="70" cy="52" rx="4" ry="5" fill="white" />
      <ellipse cx="50" cy="53" rx="2.5" ry="3" fill="#3a2a1a" />
      <ellipse cx="70" cy="53" rx="2.5" ry="3" fill="#3a2a1a" />
      <path d="M52 65 Q60 70 68 65" stroke="#c87" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <rect x="40" y="82" width="40" height="60" rx="6" fill={c.shirt} />
      <path d="M40 82 L25 85 L22 140 L40 142z" fill={c.shirt} />
      <path d="M80 82 L95 85 L98 140 L80 142z" fill={c.shirt} />
      <ellipse cx="25" cy="140" rx="10" ry="12" fill={c.skin} />
      <ellipse cx="95" cy="140" rx="10" ry="12" fill={c.skin} />
      <rect x="42" y="142" width="17" height="50" rx="4" fill={c.pants} />
      <rect x="61" y="142" width="17" height="50" rx="4" fill={c.pants} />
      <rect x="40" y="188" width="21" height="10" rx="4" fill="#222" />
      <rect x="59" y="188" width="21" height="10" rx="4" fill="#222" />
      {style === 'professor' && (
        <ellipse cx="60" cy="20" rx="28" ry="8" fill={c.hair} stroke={c.hair} strokeWidth="2" />
      )}
      {style === 'doctor' && (
        <rect x="50" y="78" width="20" height="4" rx="2" fill="#e74c3c" />
      )}
      {style === 'nobleman' && (
        <path d="M35 30 L60 15 L85 30 L80 32 L60 18 L40 32z" fill={c.hair} />
      )}
    </svg>
  );
}