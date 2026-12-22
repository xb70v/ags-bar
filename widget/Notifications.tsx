import app from "ags/gtk4/app"
import { Astal, Gtk, Gdk } from "ags/gtk4"
import Adw from "gi://Adw"
import GLib from "gi://GLib"
import AstalNotifd from "gi://AstalNotifd"
import {createBinding, For, createState, onCleanup } from "ags"


function isIcon(icon?: string | null) {
  const iconTheme = Gtk.IconTheme.get_for_display(Gdk.Display.get_default()!)
  return icon && iconTheme.has_icon(icon)
}

function fileExists(path: string) {
  return GLib.file_test(path, GLib.FileTest.EXISTS)
}

function time(time: number, format = "%H:%M") {
  return GLib.DateTime.new_from_unix_local(time).format(format)!
}

function urgency(n: AstalNotifd.Notification) {
  const { LOW, NORMAL, CRITICAL } = AstalNotifd.Urgency
  switch (n.urgency) {
    case LOW:
      return "low"
    case CRITICAL:
      return "critical"
    case NORMAL:
    default:
      return "normal"
  }
}

interface NotificationProps {
  notification: AstalNotifd.Notification
}


export default function Notifications({notification: n}: NotificationProps) {
	const notifd = AstalNotifd.get_default()

	return (
		<Adw.Clamp maximumSize={300}>
		 <box class="Notification" spacing={6} widthRequest={300}>
		  {(n.appIcon || isIcon(n.desktopEntry)) && (
		    <image visible={Boolean(n.appIcon || n.desktopEntry} iconName={n.appIcon || n.dektopEntry} />
		  )}
		  <box orientation={Gtk.Orientation.VERTICAL} spacing={3}>
		   <label label="Title" halign={Gtk.Align.START} class="title"/>
		   <label label="The text of this notification 676767676767 676767676767 6767676767 6767676767 6767676767 67676767" wrap={true} halign={Gtk.Align.START} />
		  </box>
		 </box>
		</Adw.Clamp>
	)
}
