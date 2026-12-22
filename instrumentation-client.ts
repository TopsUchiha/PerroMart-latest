// Runs before the page starts up. Extensions such as Wappalyzer read the framework version from here.
delete (window as unknown as { next?: { version?: string } }).next?.version
