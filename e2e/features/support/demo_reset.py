"""Puts the real app's demo lab back the way it started, so every scenario begins from the same data.

The SimBox API offers POST /api/test/reset only when it runs with SIMS_API=fake. The prototype needs
nothing: it starts fresh on every page load."""
from __future__ import annotations

import urllib.error
import urllib.request

from support.config import Settings


def reset_demo_data(settings: Settings) -> None:
    request = urllib.request.Request(settings.reset_url, method="POST", data=b"")
    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            if response.status >= 300:
                raise RuntimeError(f"Reset answered {response.status}")
    except urllib.error.URLError as error:
        raise RuntimeError(
            f"Couldn't reset the demo data at {settings.reset_url}. "
            "Start the SimBox API with SIMS_API=fake and the web app first (see e2e/README.md)."
        ) from error
