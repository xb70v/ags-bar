import app from "ags/gtk4/app"
import { Astal, Gtk } from "ags/gtk4"
import Adw from "gi://Adw"
import AstalNotifd from "gi://AstalNotifd"
import {createBinding, For, createState, onCleanup } from "ags"

export default function Notifications({gdkmonitor}: {gdkmonitor: Gdk.Monitor}) {
	const notifd = AstalNotifd.get_default()

	return (
		<window
		$={(self) =>  onCleanup(() => self.destroy())}
		class="Notifications"
		gdkmonitor={gdkmonitor}
		visible={false}
		anchor={Astal.WindowAnchor.TOP | Astal.WindowAnchor.RIGHT}>
		<Adw.Clamp maximumSize={300}>
		 <box class="Notification" spacing={6} widthRequest={300}>
		  <image iconName="org.mozilla.Thunderbird" iconSize={Gtk.IconSize.LARGE} />
		  <box orientation={Gtk.Orientation.VERTICAL} spacing={3}>
		   <label label="Title" halign={Gtk.Align.START} class="title"/>
		   <label label="The text of this notification 676767676767 676767676767 6767676767 6767676767 6767676767 67676767" wrap={true} halign={Gtk.Align.START} />
		  </box>
		 </box>
		</Adw.Clamp>
		</window>
	)
}
