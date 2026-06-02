import type { Config, Resource } from "@greenwood/cli";

// another frontend lib shipping backend to the client :/
// https://app.unpkg.com/typegpu@0.8.2/files/chunk-CRZWTZM2.js#L1
class ProcessEnvReplaceResource {
  async shouldIntercept(url: URL) {
    return url.pathname.endsWith('chunk-CRZWTZM2.js');
  }

  async intercept(url: URL, request: Request, response: Response) {
    const body = await response.text();
    const env = process.env.__GWD_COMMAND__ === 'develop' ? 'development' : 'production';
    const contents = body.replace(/process.env.NODE_ENV/g, `"${env}"`);

    return new Response(contents, {
      headers: new Headers({
        'Content-Type': 'text/javascript'
      })
    });
  }
}

export default {
  useTsc: true,
  plugins: [{
    type: 'resource',
    name: 'process-env-replace',
    provider: (): Resource => new ProcessEnvReplaceResource()
  }]
} satisfies Config;