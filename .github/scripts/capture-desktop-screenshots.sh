#!/usr/bin/env bash
set -euo pipefail

app="src-tauri/target/debug/anime-character-maker"
output_dir="artifacts/editor-screenshots"
fixture="artifacts/vrm-smoke-fixture/AdultRig-230-bones.vrm"
log_file="$output_dir/application.log"

mkdir -p "$output_dir"

if [[ ! -x "$app" ]]; then
  echo "Tauri executable was not found at $app" >&2
  exit 1
fi
if [[ ! -s "$fixture" ]]; then
  echo "The generated 230-joint VRM fixture was not found at $fixture" >&2
  exit 1
fi

fixture="$(realpath "$fixture")"
cp "$fixture" "$output_dir/AdultRig-230-bones.vrm"

export GDK_BACKEND=x11
export LIBGL_ALWAYS_SOFTWARE=1

"$app" >"$log_file" 2>&1 &
app_pid=$!

cleanup() {
  if kill -0 "$app_pid" 2>/dev/null; then
    kill "$app_pid" 2>/dev/null || true
    wait "$app_pid" 2>/dev/null || true
  fi
}
trap cleanup EXIT

window_id=""
for attempt in $(seq 1 40); do
  if ! kill -0 "$app_pid" 2>/dev/null; then
    echo "The Tauri application exited before its window appeared." >&2
    cat "$log_file" >&2
    exit 1
  fi

  window_id="$(xdotool search --onlyvisible --name 'Anime Character Maker' 2>/dev/null | head -n 1 || true)"
  if [[ -n "$window_id" ]]; then
    break
  fi
  sleep 1
done

if [[ -z "$window_id" ]]; then
  echo "Could not find the Anime Character Maker window." >&2
  cat "$log_file" >&2
  exit 1
fi

# Give WebKit and the Three.js preview time to finish their first render.
sleep 8

capture_window() {
  local width="$1"
  local height="$2"
  local filename="$3"
  local geometry actual_width actual_height

  xdotool windowactivate --sync "$window_id"
  xdotool windowmove "$window_id" 0 0
  xdotool windowsize "$window_id" "$width" "$height"
  sleep 3

  geometry="$(xdotool getwindowgeometry --shell "$window_id")"
  actual_width="$(sed -n 's/^WIDTH=//p' <<<"$geometry")"
  actual_height="$(sed -n 's/^HEIGHT=//p' <<<"$geometry")"

  if [[ "$actual_width" != "$width" || "$actual_height" != "$height" ]]; then
    echo "Expected a ${width}x${height} window, got ${actual_width}x${actual_height}." >&2
    exit 1
  fi

  import -window "$window_id" -silent "$output_dir/$filename"
  local image_size
  image_size="$(identify -format '%wx%h' "$output_dir/$filename")"
  if [[ "$image_size" != "${width}x${height}" ]]; then
    echo "Expected a ${width}x${height} screenshot, got $image_size." >&2
    exit 1
  fi

  echo "Captured $output_dir/$filename ($image_size)"
}

capture_window 1440 900 editor-1440x900.png
capture_window 900 600 editor-900x600.png

# Exercise the same keyboard shortcut and native file picker a user uses.
xdotool windowactivate --sync "$window_id"
xdotool key --clearmodifiers ctrl+o
sleep 2
xdotool key --clearmodifiers ctrl+l
sleep 1
xdotool type --clearmodifiers --delay 2 "$fixture"
xdotool key --clearmodifiers Return
sleep 2

# GTK file chooser may first navigate to the file's parent directory.
active_window="$(xdotool getactivewindow 2>/dev/null || true)"
if [[ "$active_window" != "$window_id" ]]; then
  xdotool key --clearmodifiers Return
fi

for attempt in $(seq 1 30); do
  active_window="$(xdotool getactivewindow 2>/dev/null || true)"
  if [[ "$active_window" == "$window_id" ]]; then
    break
  fi
  sleep 1
done

if [[ "$active_window" != "$window_id" ]]; then
  echo "The VRM import dialog did not close after choosing the smoke-test fixture." >&2
  exit 1
fi

# Allow GLTFLoader and VRMLoaderPlugin to finish, then capture the imported scene tree.
sleep 8
capture_window 1440 900 editor-vrm-230-bones-1440x900.png
