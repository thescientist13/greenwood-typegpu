# greenwood-typegpu

A demonstration repo with examples of using [**Greenwood**](https://greenwoodjs.dev) and [**TypeGPU**](https://docs.swmansion.com/TypeGPU/).

## Setup

1. Clone the repo
1. Have NodeJS LTS installed (or run `nvm use`)
1. Run `npm ci`

To start the dev server, run `npm run dev`.

## Demos

- `/demos/webcam/` - Converts live camera frames into a GPU-generated ASCII mosaic by measuring image luminance and selecting matching glyphs.
- `/demos/triangle/` - Builds the smallest complete TypeGPU render pipeline and draws a colored triangle.
- `/demos/game-of-life/` - Runs Conway's Game of Life in a compute shader with ping-pong state buffers and interactive cell editing.
- `/demos/ray-marching/` - Renders a lit signed-distance-field scene with ray marching and soft shadows.

> _These demos require a browser with WebGPU enabled.  Demos taken from the [TypeGPU example gallery](https://docs.swmansion.com/TypeGPU/examples/)._
