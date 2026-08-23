/**
 * Stale Data Watchdog
 * Monitors elapsed time since last received hardware packet.
 * If timeout exceeds threshold, transitions hardware state to 'DATA OFFLINE'.
 */

class StaleDataWatchdog {
  constructor() {
    this.lastPacketTime = null;
    this.timeoutSec = 8;
    this.isOffline = true;
    this.intervalId = null;
    this.io = null;
    this.onStateChange = null;
  }

  init(io, timeoutSec = 8) {
    this.io = io;
    this.timeoutSec = timeoutSec;
    if (this.intervalId) clearInterval(this.intervalId);

    this.intervalId = setInterval(() => {
      this.checkStatus();
    }, 1500);
  }

  updateTimeout(sec) {
    if (sec && sec > 2) {
      this.timeoutSec = sec;
    }
  }

  recordPacket() {
    const wasOffline = this.isOffline;
    this.lastPacketTime = new Date();
    this.isOffline = false;

    if (wasOffline && this.io) {
      this.io.emit('device:status', {
        bluetoothStatus: 'CONNECTED',
        arduinoStatus: 'ONLINE',
        dataStatus: 'LIVE',
        lastSeen: this.lastPacketTime
      });
    }
  }

  setExplicitDisconnect() {
    this.isOffline = true;
    this.lastPacketTime = null;
    if (this.io) {
      this.io.emit('device:status', {
        bluetoothStatus: 'DISCONNECTED',
        arduinoStatus: 'OFFLINE',
        dataStatus: 'DATA OFFLINE',
        lastSeen: null
      });
    }
  }

  checkStatus() {
    if (!this.lastPacketTime) {
      if (!this.isOffline) {
        this.isOffline = true;
        this.broadcastOffline();
      }
      return;
    }

    const elapsedSeconds = (Date.now() - new Date(this.lastPacketTime).getTime()) / 1000;
    if (elapsedSeconds > this.timeoutSec && !this.isOffline) {
      this.isOffline = true;
      this.broadcastOffline();
    }
  }

  broadcastOffline() {
    if (this.io) {
      this.io.emit('device:status', {
        bluetoothStatus: 'DISCONNECTED',
        arduinoStatus: 'OFFLINE',
        dataStatus: 'DATA OFFLINE',
        lastSeen: this.lastPacketTime,
        message: 'No hardware packet received within timeout window'
      });
    }
  }

  getStatus() {
    return {
      isOffline: this.isOffline,
      lastSeen: this.lastPacketTime,
      timeoutSec: this.timeoutSec,
      statusLabel: this.isOffline ? 'DATA OFFLINE' : 'LIVE'
    };
  }
}

export const watchdog = new StaleDataWatchdog();
