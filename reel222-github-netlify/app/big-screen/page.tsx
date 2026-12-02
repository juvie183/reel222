import Link from 'next/link';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Watch on your TV' };
export default function BigScreenPage() {
  return <main className="shell mirror-guide"><h1>Watch REEL on your big screen</h1><p>Mirror this computer to your LG television. Your TV does not need to load REEL or use its own web browser.</p>
    <section><h2>Wireless · Windows and LG Screen Share</h2><ol><li>Turn on your LG TV. Open Screen Share if your model has that option.</li><li>On your Windows computer, press <kbd>Win</kbd> + <kbd>K</kbd> and choose your TV. Accept the connection on the television.</li><li>Press <kbd>Win</kbd> + <kbd>P</kbd> and choose Duplicate if needed.</li><li>Return to REEL, enable TV mode in the navigation, select a title and use the player’s Fullscreen button. Choose your TV as the sound output if needed.</li></ol><p>Both devices must support wireless display (Miracast). If your TV is not listed, use HDMI instead.</p></section>
    <section><h2>Wired · HDMI</h2><ol><li>Connect the computer to the TV with HDMI.</li><li>Select that HDMI input using your LG remote.</li><li>Press <kbd>Win</kbd> + <kbd>P</kbd> and select Duplicate or Extend. Open REEL on the TV display.</li></ol><p>For Mac, use AirPlay screen mirroring if your LG supports it, or HDMI.</p></section>
    <section><h2>Playback tips</h2><p>TV mode enlarges controls and uses a wide theater layout. The player’s Fullscreen button hides the surrounding interface. Press Escape to leave fullscreen. Use a compatible display and authorized media. Mirroring cannot improve the original resolution or override playback restrictions; protected videos may not mirror. The TV mode button changes the layout only: Windows or macOS handles the connection.</p></section>
    <Link className="mirror-home" href="/">Back to REEL</Link>
    <p><a className="provider-link" href="https://www.lg.com/us/support/help-library/how-to-display-your-pc-screen-on-your-lg-tv--20155311452172">LG official screen-sharing help</a> · <a className="provider-link" href="https://support.microsoft.com/en-us/windows/hardware/display-graphics/screen-mirroring-and-projecting-to-your-pc-or-wireless-display">Windows official mirroring help</a></p>
  </main>;
}
