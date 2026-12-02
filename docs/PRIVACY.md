# Privacy and data handling

PlotCraft requests browser geolocation only when the user selects Use GPS. Input state is held in browser memory unless explicitly saved on device. The app does not upload coordinates, read account data, or store analytics. A user may choose to open Google Maps externally; that sends the address or coordinates to Google and is governed by its own privacy terms. The downloaded project JSON includes the address and location if entered: inspect and remove private data before publishing or sharing. The SVG does not embed coordinates or the address. Never commit actual private plot information to a public repository. Example data is illustrative.

## Project workspace (v0.2)
Save on device explicitly stores the current inputs, optional site label and coordinates, and cost assumptions in localStorage. Restore and Forget controls are provided. Shared browser profiles are not confidential. JSON and CSV exports may contain project details; review before sharing. The application makes no analytics requests. Opening the external map shares the selected query with the map provider.

## Optional design assistant
The on-device browser model receives only numeric schematic facts and room names, not site address or coordinates. Browser support varies and the browser may download its model. The app does not call a remote LLM endpoint. AI output is unverified text. The checklist needs no model.
