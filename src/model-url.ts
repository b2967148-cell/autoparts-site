/* The engine model is a binary asset, not part of the bundle.
   The bundler accepts zip but not .glb, so v8-engine.glb ships inside
   v8-engine.glb.zip: the builder emits it as a content-hashed file under
   assets/ and the viewer fetches and unpacks it only when its stage comes into
   view. Keeping 1.5 MB of model data out of main.js is what keeps the first
   load small on a mobile connection. */
import modelZip from './models/v8-engine.glb.zip';

export const ENGINE_MODEL_URL: string = modelZip;
