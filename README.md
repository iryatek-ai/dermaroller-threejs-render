# Dermaroller • Three.js

A frame-addressable, 28.867-second reconstruction of a vertical product animation. The timeline has 866 frames at 30 fps and uses the reference dimensions of 464 × 848.

## Playback

Use Node.js 22 or newer and Chrome with WebGL 2. Run `npm ci`, then `npm start` and open [the local player](http://127.0.0.1:8017). Click the picture to play or pause. The audio control seeks through the timeline and Captions toggles the English overlay. The player follows audio time and may skip frames on slower devices. The offline exporter renders every frame.

## Editing the scene

- `roller.js` constructs the contoured grip, fork, axle, nine rings and 540 instanced needles. Edit the pose table to change framing and rotation.
- `portrait.js` uses a relief surface and UV samples of the supplied face and neck. Areas obscured by the product are approximated. The portrait is designed for this camera path.
- `macro.js` builds recessed, animated openings in the surface and instanced cells. The camera uses the measured spacing, foreshortening and grid rotation in `track.js`. The top-down view and the return to the product use keyed poses.
- `main.js` handles focus blur, transitions and playback. `captions.js` has the text cues in frames.
- `assets` includes the reference audio and five texture samples. The original film is not used as a video layer. This reconstruction preserves the supplied narration for audiovisual comparison. The animation is illustrative.

## GitHub render

Run **Three.js studio** from Actions. Choose `preview` for 30 stills or `full` for H.264 with AAC audio. Chrome uses SwiftShader. FFprobe verifies the frame count, size, rate and audio codec. The workflow has read-only repository permissions and exports the public render as a checksummed ZIP in the run log. To retrieve a completed job with GitHub CLI and Python, run `python receive.py RUN_ID OUTPUT_DIRECTORY` inside the repository.

