import St from 'gi://St';
import Main from 'resource:///org/gnome/shell/ui/main.js';
import Gio from 'gi://Gio';
import Clutter from 'gi://Clutter';
import { AppSystem } from 'resource:///org/gnome/shell/misc/appSystem.js';

let dockContainer;
let signals = [];

export default class MacosDockExtension {
    enable() {
        this._createDock();
        this._refreshDock();

        // Nasłuchiwanie zmian w aplikacjach
        const appSystem = AppSystem.get_default();
        signals.push(appSystem.connect('installed-changed', () => this._refreshDock()));
        signals.push(appSystem.connect('running-changed', () => this._refreshDock()));
    }

    disable() {
        const appSystem = AppSystem.get_default();
        for (let id of signals)
            appSystem.disconnect(id);
        signals = [];

        if (dockContainer) {
            dockContainer.destroy();
            dockContainer = null;
        }
    }

    _createDock() {
        dockContainer = new St.BoxLayout({
            style_class: 'macos-dock',
            vertical: false,
            reactive: true,
            y_align: Clutter.ActorAlign.END
        });

        Main.layoutManager.addChrome(dockContainer);
        this._reposition();

        signals.push(Main.layoutManager.connect('monitors-changed', () => this._reposition()));
    }

    _reposition() {
        const monitor = Main.layoutManager.primaryMonitor;
        dockContainer.set_position(
            Math.floor(monitor.x + monitor.width / 2 - dockContainer.width / 2),
            monitor.y + monitor.height - 90
        );
    }

    _refreshDock() {
        dockContainer.destroy_all_children();

        const appSystem = AppSystem.get_default();
        const runningApps = appSystem.get_running();

        for (const app of runningApps) {
            const icon = app.create_icon_texture(48);
            const button = new St.Button({ child: icon, style_class: 'dock-icon' });

            // Kliknięcie w ikonę: przełączanie/minimalizacja
            button.connect('clicked', () => {
                if (app.state === 2) {
                    const windows = app.get_windows();
                    if (windows.length > 0) {
                        const win = windows[0];
                        if (win.has_focus()) win.minimize();
                        else win.activate(global.get_current_time());
                    }
                } else {
                    app.activate();
                }
            });

            dockContainer.add_child(button);
        }

        this._reposition();
    }
}
import St from 'gi://St';
import Main from 'resource:///org/gnome/shell/ui/main.js';
import Gio from 'gi://Gio';
import Clutter from 'gi://Clutter';
import { AppSystem } from 'resource:///org/gnome/shell/misc/appSystem.js';

let dockContainer;
let signals = [];

export default class MacosDockExtension {
    enable() {
        this._createDock();
        this._refreshDock();

        // Nasłuchiwanie zmian w aplikacjach
        const appSystem = AppSystem.get_default();
        signals.push(appSystem.connect('installed-changed', () => this._refreshDock()));
        signals.push(appSystem.connect('running-changed', () => this._refreshDock()));
    }

    disable() {
        const appSystem = AppSystem.get_default();
        for (let id of signals)
            appSystem.disconnect(id);
        signals = [];

        if (dockContainer) {
            dockContainer.destroy();
            dockContainer = null;
        }
    }

    _createDock() {
        dockContainer = new St.BoxLayout({
            style_class: 'macos-dock',
            vertical: false,
            reactive: true,
            y_align: Clutter.ActorAlign.END
        });

        Main.layoutManager.addChrome(dockContainer);
        this._reposition();

        signals.push(Main.layoutManager.connect('monitors-changed', () => this._reposition()));
    }

    _reposition() {
        const monitor = Main.layoutManager.primaryMonitor;
        dockContainer.set_position(
            Math.floor(monitor.x + monitor.width / 2 - dockContainer.width / 2),
            monitor.y + monitor.height - 90
        );
    }

    _refreshDock() {
        dockContainer.destroy_all_children();

        const appSystem = AppSystem.get_default();
        const runningApps = appSystem.get_running();

        for (const app of runningApps) {
            const icon = app.create_icon_texture(48);
            const button = new St.Button({ child: icon, style_class: 'dock-icon' });

            // Kliknięcie w ikonę: przełączanie/minimalizacja
            button.connect('clicked', () => {
                if (app.state === 2) {
                    const windows = app.get_windows();
                    if (windows.length > 0) {
                        const win = windows[0];
                        if (win.has_focus()) win.minimize();
                        else win.activate(global.get_current_time());
                    }
                } else {
                    app.activate();
                }
            });

            dockContainer.add_child(button);
        }

        this._reposition();
    }
}
