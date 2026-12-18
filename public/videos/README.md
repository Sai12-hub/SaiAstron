# Astron Careers — cinematic card videos

The three "Why Astron" cards are wired to play cinematic background videos.
**The video files do not exist yet** — until licensed footage is added, the cards
gracefully fall back to their still photos (`public/careers/culture-1/2/3.jpg`).
No broken UI will appear with or without the files.

## Drop-in files (exact names, lowercase)

| File | Card |
|---|---|
| `public/videos/meaningful-impact.mp4` | 01 Meaningful impact |
| `public/videos/team-working.mp4` | 02 Craft with care |
| `public/videos/growth-in-motion.mp4` | 03 Growth in motion |

## Format requirements

- MP4 (H.264, yuv420p — baseline/main profile for widest support)
- 16:9 (1920×1080 or 1280×720)
- 6–10 seconds, cut for seamless looping
- **Muted** (no audio track — saves ~10% size and avoids autoplay issues)
- Target size: **≤ 3 MB each** (aim lower: cards are ~430px wide on screen)

Suggested compression (ffmpeg):

```
ffmpeg -i input.mp4 -an -vcodec libx264 -crf 27 -preset slow -vf "scale=1280:-2" -movflags +faststart output.mp4
```

## Sourcing

Use properly licensed footage only (Artgrid / Storyblocks / Envato Elements /
your own shoot). Search terms that match the art direction:

- "technology team collaborating office"
- "software engineers teamwork cinematic"
- "developers collaborating around screen"
- "modern technology office team dark"

Scene guidance per card (see design brief): Card 1 — an engineer deeply focused
on a complex problem; Card 2 — 4–6 professionals collaborating around a large
screen; Card 3 — mentoring / knowledge-sharing between colleagues.

## Behavior implemented in code

- Videos autoplay muted, loop, `playsInline`, `preload="metadata"`, poster = card photo
- Mount only when the card nears the viewport (IntersectionObserver), on ≥900px
  viewports, and never when `prefers-reduced-motion: reduce` is set — mobile and
  reduced-motion users get the still photo only (performance + comfort)
- Fade in over the still image only once playback is possible (`onCanPlay`);
  on any load error the video unmounts and the photo remains
