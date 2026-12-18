import { Box } from '@mui/material';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';

/** Editorial studio composition; decorative only, with no external assets or JS animation loop. */
export function HeroOrbitAnimation({ sx = {} }: { sx?: object }) {
  return (
    <Box className="studio-visual" sx={sx} aria-hidden="true">
      <div className="studio-visual-grid" />
      <div className="studio-visual-glow" />
      <div className="studio-panel studio-main-panel">
        <div className="studio-panel-head"><span className="studio-window-dots"><i /><i /><i /></span><span>ASTRONUP / STUDIO</span></div>
        <div className="studio-art">
          <svg viewBox="0 0 320 210" fill="none" className="studio-ribbon">
            <defs><linearGradient id="studio-ribbon-color" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#b2dff2"/><stop offset=".47" stopColor="#1786b4"/><stop offset="1" stopColor="#0b5578"/></linearGradient></defs>
            {Array.from({length: 13}, (_, i) => <path key={i} d={`M ${-12+i*9} 175 C 38 ${25+i*5}, 120 ${-15+i*9}, 182 ${85+i*5} S 271 ${195-i*4}, 331 ${26+i*5}`} stroke="url(#studio-ribbon-color)" strokeWidth="1.6" opacity={.25+i*.047} />)}
          </svg>
          <div className="studio-art-mark"><img src="/brand/astron-up-logo.svg" width={54} height={54} alt="" /></div>
        </div>
        <div className="studio-panel-footer"><span>Ideas into impact</span><span>01 — 03</span></div>
      </div>
      <div className="studio-panel studio-mini studio-mini-one"><span className="studio-mini-icon"><AutoAwesomeRoundedIcon fontSize="small"/></span><div><small>01 / DISCOVER</small><strong>Strategy & design</strong></div></div>
      <div className="studio-panel studio-mini studio-mini-two"><span className="studio-mini-icon"><CodeRoundedIcon fontSize="small"/></span><div><small>02 / CREATE</small><strong>Digital products</strong></div></div>
      <div className="studio-panel studio-mini studio-mini-three"><span className="studio-mini-icon"><TrendingUpRoundedIcon fontSize="small"/></span><div><small>03 / EVOLVE</small><strong>Growth & impact</strong></div></div>
    </Box>
  );
}
