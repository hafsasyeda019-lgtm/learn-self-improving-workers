// The one door out of the sandbox. Every call a tool makes goes through here, so a host that is
// not on the environment's list can't be reached, whatever the model asks for.
export class HostNotAllowed extends Error {
  constructor(host: string) {
    super(`host_not_allowed: ${host} is not on this environment's allow list, so the sandbox refused the request.`);
    this.name = "HostNotAllowed";
  }
}

export function sandboxFetch(allowedHosts: readonly string[], fetcher: typeof fetch = (input, init) => fetch(input, init)): typeof fetch {
  return async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input);
    const isLocal = url.hostname === "localhost";
    if (!allowedHosts.includes(url.hostname) || (url.protocol !== "https:" && !isLocal)) throw new HostNotAllowed(url.hostname);
    // An allowed host must not be able to send the request on to another one.
    const response = await fetcher(input, { ...init, redirect: "manual" });
    if (response.status >= 300 && response.status < 400) throw new HostNotAllowed(`a redirect from ${url.hostname}`);
    return response;
  };
}
