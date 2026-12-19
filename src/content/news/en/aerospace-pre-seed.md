---
slug: "aerospace-pre-seed"
title: "Meowpany Aerospace: we're in pre-seed"
date: 2026-12-19
summary: "Uncrewed aircraft that measure the environment, the software that connects them and the evidence behind every flight. What we've built, what's missing and why we're raising our first round."
seoDescription: "What Meowpany Aerospace is, what's already built, what's missing and why we're raising our first round."
topic: "company"
icon: "plane"
tag: "Aerospace"
pinned: true
---

Through 2026 we built custom software for small businesses. Alongside it, without announcing anything, we started on something bigger: **Meowpany Aerospace**, a platform of uncrewed aircraft that measure the environment and deliver data a client can trust. Today we're telling the whole story, because we've entered **pre-seed**: we're raising our first round to take it from the test bench into the air.

## Where it comes from

It started on the ground. [CAUCE](/en/work/cauce/) is our network of microclimate stations: an ESP32 that measures, checks every sample, keeps it when there's no network and syncs it when the connection returns, without duplicating anything.

Building it, we realised the hard part wasn't the sensor. It was **moving data from the field to a server without losing or inventing any of it**. That piece worked so well that we split it out of CAUCE and gave it its own name: **ALEXANDRA**. The next question was obvious: if a node on a pole can do it, why not one that flies?

## What's already built

This isn't a slide deck with drawings. It's working software that tests itself on every change.

### ALEXANDRA, the data plane

- **Our own protocol, version 2.** Each record carries position, attitude, power and what the sensor measured, with its time, its priority and its own error check. The server stores each record exactly once, so retries never duplicate anything.
- **An on-board service.** `alexandra-node` runs on the aircraft's mission computer (a Raspberry Pi, a Jetson or any Linux or Windows machine). It listens to the autopilot, tags each sample with the current position and writes everything to disk. If the link drops or the aircraft goes out of range, nothing is lost: it syncs when it can, **most urgent first**.
- **Identity and signatures.** Every node has its own Ed25519 key, a small certificate authority issues and revokes its certificates, and firmware updates are signed.
- **It only listens.** ALEXANDRA reads the autopilot's telemetry but **never sends it commands**. Flight control stays on PX4 or ArduPilot, where it belongs.
- **Backwards compatible.** CAUCE stations keep syncing against the same server without changing a line.

### The operations console

On top of ALEXANDRA we built the console the operator uses, in English and Spanish:

- **Fleet.** Stations, aircraft and on-board devices, with flight hours and maintenance worked out from real logs.
- **Missions with rules.** Area, plan, pilot in command and authorization number. **A mission cannot start without an authorization, without a pilot, or with an aircraft that is due for maintenance.**
- **Planner.** Lays out a survey over an area (irregular shapes too) from altitude, sensor swath and overlap, checks altitude, range, flight time and geofence, and exports the plan to QGroundControl.
- **Flight logs.** Reads PX4, ArduPilot and MAVLink logs and sums them up: armed time, distance, maximum height, speed, battery, mode changes and warnings.
- **Environmental intelligence.** For each flown mission it gathers the samples inside its time window and area, computes statistics and maps the variable. **Where there are no samples nearby, the cell stays empty**: we prefer an honest gap to an invented number.
- **Client report.** A PDF with the mission facts, statistics per variable and the surveyed area.
- **Evidence packs.** A signed record of every flight: mission, authorization, approved plan, events and the fingerprint of the original log. **Anyone can verify it without our system and without internet access.** The pack itself states what it proves and what it doesn't, so nobody has to trust a brochure.
- **Installs on the client's server.** One archive with everything inside. The data, the domain and the certificate belong to the client, and nothing in the install calls a service of ours.

Across both projects there are **more than 440 automated tests** and about 22,000 lines of C++ for the node, run on every change. One of them even starts a server, simulates a full flight with an autopilot and checks what arrives on the other side.

## What it measures

Besides the aircraft's position, attitude and power, the protocol already knows air temperature and humidity, pressure, particulate matter (PM1, PM2.5 and PM10), CO₂, volatile organic compounds, UV index, light, water temperature, vegetation index (NDVI) and methane. Every sample travels with the exact place it was taken.

That answers concrete questions: how heat spreads across a neighbourhood, what happens to the air around an industrial plant, how a crop is doing, or where methane shows up on a dairy farm or a landfill.

## The aircraft

We've designed three platforms, each for a different job:

| Model | Type | What for |
| --- | --- | --- |
| **MEOWPANY A1** | Fixed wing | Research platform: covers large areas on little energy. It's ALEXANDRA's first payload. |
| **MEOWPANY A2** | Vertical take-off (VTOL) | Takes off and lands on site, flies itself back to base and is reused. Civil use only. |
| **MEOWPANY A3** | Multirotor | Utility work: short, precise flights and hovering. |

The speeds and endurance in the planner today are **design targets, not measured performance**. We'll replace them with bench and flight-test results as we get them, and we'll say so.

## What we don't do

We're saying it clearly from the start:

- **It's not for military use.** Not now and not as a plan.
- **We don't fly the aircraft.** A proven autopilot (PX4 or ArduPilot) does that. We take care of the data.
- **It doesn't replace authorization.** The planner's limits are set from each operator's authorization. The system requires an authorization number, but it doesn't encode any regulation on its own.

## Where we are

We're in **pre-seed**. The software is built and tested end to end in simulation, with simulated autopilots and synthetic logs. What's missing is what costs the most: **real aircraft, calibrated sensors and flight hours**.

The round is for exactly that:

1. **Build and test the first prototypes**, starting with the A1.
2. **Measure on the bench and in flight**, and replace every design target with a real number.
3. **Fly the first pilot missions** with clients who need environmental data.
4. **Sort out the authorizations** to operate within current regulations.

## How to join

We're looking for angel investors and funds that invest at this stage, and also for **partners**: drone operators, farmers, local governments, companies with environmental commitments and researchers who need to measure from the air.

If you'd like to invest, try it or just see it up close, [write to us](/en/contact/) or [book a call](/en/book/). We'll show you the console running and answer any question, the uncomfortable ones too.
