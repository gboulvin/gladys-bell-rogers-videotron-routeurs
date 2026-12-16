# Bell

Local monitoring of Bell, Rogers and Vidéotron routers (Hitron CODA).

## Installation

Open **Integrations**, then the external integrations store, search for **Bell** and click **Install**.

## Configuration

Fill in the router address (usually `192.168.0.1`), the admin username (often `cusadmin`) and the password, then click **Test the connection**. Everything stays on your local network; the password is never logged. Available in Canada only.

## Devices

The **Router** device shows whether the router is reachable and how many devices are connected. It is refreshed at the interval you set (one minute minimum).

## Scenes and dashboards

- Triggers **Device connected** and **Device disconnected** (filter by MAC address; variables `name`, `mac`, `ip`). Nothing fires on the first read after start.
- Action **Refresh connected devices**: reads the router now; outputs `online` and `connected_count`; fires no trigger.
- Widget **Router status**: state, device count, list of connected devices and a refresh button.

## Help

If the test fails, check the address, the credentials and that Gladys can reach the router. Tested protocol: Hitron CODA modems; other models are not supported.
