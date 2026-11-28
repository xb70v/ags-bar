import app from "ags/gtk4/app"
import GLib from "gi://GLib"
import { Astal, Gtk, Gdk } from "ags/gtk4"
import { execAsync } from "ags/process"
import { createPoll } from "ags/time"
import { For, With, createBinding, createState, onCleanup } from "ags"
import Gio from "gi://Gio"
import UDisks from "gi://UDisks"
import AstalNetwork from "gi://AstalNetwork"
import AstalBattery from "gi://AstalBattery"
import AstalWp from "gi://AstalWp"
import AstalHyprland from "gi://AstalHyprland"
import AstalMpris from "gi://AstalMpris"
import AstalApps from "gi://AstalApps"
import AstalTray from "gi://AstalTray"
import AstalBluetooth from "gi://AstalBluetooth"
import AstalPowerProfiles from "gi://AstalPowerProfiles"
import Pango from "gi://Pango"
import Adw from "gi://Adw"


export default function Bar({gdkmonitor}: {gdkmonitor: Gdk.Monitor}) {
  const { TOP, LEFT, RIGHT } = Astal.WindowAnchor
  let win: Astal.Window
  onCleanup(() => {
	  win.destroy()
  })

  return (
    <window
      $={(self) => (win=self)}
      visible
      name={"bar"+gdkmonitor.connector}
      class="Bar"
      gdkmonitor={gdkmonitor}
      exclusivity={Astal.Exclusivity.EXCLUSIVE}
      anchor={TOP | LEFT | RIGHT}
      application={app}
    >
     <centerbox>
      <box $type="start" spacing={0}>
       <Menu />
       <Taskbar />
      </box>
      <box $type="center">
       <Players/>
      </box>
      <box $type="end" spacing={0}>
       <Tray />
       <Speaker />
       <Bluetooth />
       <Network />
       <Batt />
       <Clock />
      </box>
     </centerbox>
    </window>
  )
}
function Batt(){
	const battery = AstalBattery.get_default()
	const level = createBinding(battery, "percentage")((p) => String(Math.floor(p*100)))

	return(
		<menubutton class="bar">
		<box spacing={1}>
			<label label={level} />
			<image iconName={createBinding(battery, "iconName")} />
			<levelbar orientation={Gtk.Orientation.HORIZONTAL} widthRequest={29} value={0.3} visible={false}>
			<label label={level} />
			</levelbar>
		</box>
		<popover has-arrow={false} class="bar">
		 <BattMenu />
		</popover>
		</menubutton>
	)
}
function Clock(){
	const time=createPoll("", 100, () => {
		return GLib.DateTime.new_now_local().format("%H:%M")!
	})
	const date = createPoll("", 1000, () => {
		return GLib.DateTime.new_now_local().format("%A, %d. %B")!
	})
	return(
		<menubutton class="bar">
		<box>
		 <label label={time} />
		</box>
		<popover has-arrow={false} class="bar">
		 <box orientation = {Gtk.Orientation.VERTICAL} spacing = {8}>
		 <label label = {date} />
		 <Gtk.Calendar />
		 </box>
		</popover>
		</menubutton>
	)
}
function BattMenu(){
	const battery = AstalBattery.get_default()
	const rate = createBinding(battery, "energy-rate")((p) => String(Math.round(p))+"W")
	const power = AstalPowerProfiles.get_default()

	return(
		<box>
		<box orientation={Gtk.Orientation.HORIZONTAL}>
		 <box orientation={Gtk.Orientation.VERTICAL} halign={Gtk.Align.LEFT}>
		  <label label="Capacity when full: " xalign={0}/>
		  <label label="Power Draw:" xalign={0}/>
		 </box>
		 <box orientation={Gtk.Orientation.VERTICAL}>
		  <label label = {String(Math.round(battery.get_energy_full()))+"Wh"} xalign={1}/>
		  <label label = {rate} xalign={1}/>
		 </box>
		</box>
		{power.get_profiles().map(({profile}) => (
			<label label={profile.profile} />
		))}
		<button onClicked={() => console.log(power.get_profiles())}>
		<label label="67" />
		</button>
		</box>
	)
}
function Network(){
	const network = AstalNetwork.get_default()
	const wlan = createBinding(network, "Wifi")

	async function connect(ap: AstalNetwork.AccessPoint) {
		try {
			await execAsync("nmcli d wifi connect "+ap.bssid)
		} catch (error) {
			console.error(error)
		}
	}
	return(
		<box>
		 <With value={wlan}>
		  {(wlan) => {
			  const sorted = (arr: Array<AstalNetwork.AccessPoint>) => {
			  	return arr.filter((ap) => !!ap.ssid).sort((a,b) => b.strength - a.strength)
			  }
			  return (
				  <menubutton class="bar" visible={true} >
				   <image iconName={createBinding(wlan, "icon_name")} />
				   <popover has-arrow={false} class="bar">
				   <box orientation={Gtk.Orientation.VERTICAL}>
				    <box spacing={4}>
				     <image iconName={createBinding(wlan, "icon_name")} />
				     <label label = {"(2,4 GHz)"} visible = {createBinding(wlan, "frequency",)((freq) => freq < 3000)} />
				     <label label = {"(5 GHz)"} visible = {createBinding(wlan, "frequency",)((freq) => freq > 3000)} />
				     <switch active = {createBinding(wlan, "enabled")} onNotifyActive = {() => console.log(1)} />
				    </box>
				    <Gtk.Separator />
				    <box orientation={Gtk.Orientation.VERTICAL}>
				     <For each={createBinding(wlan, "accessPoints")(sorted)}>
				      {(ap: AstalNetwork.AccessPoint) => (
					      <button class="popover" onClicked={() => connect(ap)}
					      visible={createBinding(wlan, "activeAccessPoint",)((active) => active !==ap)}>
					      <box spacing = {4}>
					       <image iconName = {createBinding(ap, "iconName")} />
					       <label label = {createBinding(ap, "ssid")} />
					       <label label = {"(2,4 GHz)"} visible = {createBinding(ap, "frequency",)((freq) => freq < 3000)} />
					       <label label = {"(5 GHz)"} visible = {createBinding(ap, "frequency",)((freq) => freq > 3000)} />
					       <image
					        iconName = "object-select-symbolic"
						visible = {createBinding(wlan, "activeAccessPoint",)((active) => active === ap)}
						/>
					      </box>
					      </button>
				      )}
			 	    </For>
				    </box>
				   </box>
				   </popover>
				  </menubutton>
			  )}}
		 </With>
		</box>
	)
}
let window: Astal.Window | null = null
function showPopup(action: () => void, text: String){
	if(window){
		window.show()
	}else{
		window=<window
		visible
		application={app}
		name="Popup"
		class="Popup"
		decorated={false}>
		 <box orientation={Gtk.Orientation.VERTICAL}>
		  <label label={text} />
		  <Gtk.Separator />
		  <box orientation={Gtk.Orientation.HORIZONTAL} hexpand halign={Gtk.Align.RIGHT}>
		  <button onClicked={() => {
			action()
		   	window.destroy()
			window=null}} hexpand>
		    <label label={"OK"} />
		   </button>
		   <button onClicked={() => {window.destroy()
		   window = null}} hexpand>
		    <label label={"Cancel"} />
		   </button>
		  </box>
		  </box>
		</window> as Astal.Window
		window.show()
	}
}
function ListButton({icon, label, onClick=() => console.log("This button needs an action")}: {icon: String, label: String, onClick: () => void}){
	return (
		<button onClicked={() => onClick()} class="popover">
		 <box orientation={Gtk.Orientation.HORIZONTAL} spacing={4}>
		  <image iconName={icon} />
		  <label label={label} />
		 </box>
		</button>
	)}
function Menu(){
	const space=4
	return(
		<menubutton class="bar">
		 <image iconName={"system-shutdown-symbolic"} />
		 <popover has-arrow={false} class="bar">
		  <box orientation={Gtk.Orientation.VERTICAL}>
		  <ListButton icon={"system-shutdown-symbolic"} label={"Shutdown"} onClick={
			  () => showPopup(() => execAsync("hyprshutdown -p shutdown now").catch((err) => console.log(err)), "The system will shut down")}/>
		  <ListButton icon={"system-reboot-symbolic"} label={"Reboot"} onClick={
			  () => showPopup(() => execAsync(["bash", "-c", "systemctl reboot"]).catch((err) => console.log(err)), "The system will reboot")}/>
		  <ListButton icon={"weather-clear-night-symbolic"} label={"Suspend"} onClick={
			  () => execAsync(["bash", "-c", "loginctl lock-session && systemctl suspend"]).catch((err) => console.log(err))}/>
		  <ListButton icon={"system-log-out-symbolic"} label={"Exit hyprland"} onClick={
			  () => showPopup(() => execAsync(["bash", "-c", "hyprshutdown"]).catch((err) => console.log(err)), "You'll probably lose everything")} />
		  <ListButton icon={"system-lock-screen-symbolic"} label={"Lock"} onClick={
			  () => execAsync(["bash", "-c", "hyprlock"]).catch((err) => console.log(err))} />
		  </box>
		 </popover>
		</menubutton>
	)
}
function Speaker(){
	const wp = AstalWp.get_default()!
	const audio = createBinding(wp, "audio")

	return (
		<With value={audio}>
		{(audio) => {
			const streams=createBinding(audio, "streams")
			const speaker=audio.get_default_speaker()
			const volume = createBinding(speaker, "volume")
			const b=(bo) => {
				if(bo) return false
				return true
			}
			let i=0.8
			const s =() => i
			return(
				<menubutton class="bar" visible={createBinding(speaker, "mute")((s)=> !s)}>
				 <image iconName={createBinding(speaker, "volumeIcon")} />
				 <popover has-arrow={false} class="bar">
				 <box orientation={Gtk.Orientation.VERTICAL}>
				  <box>
				   <image iconName={createBinding(speaker, "volumeIcon")} />
				   <slider
				   widthRequest={200}
				   onChangeValue={({value}) => {
					   speaker.set_volume(value)
					   console.log(67)
				   }}
				   />
				  </box>
				<slider widthRequest={100} focusable={true} canFocus={true} onRealize={self => {
					self.value=speaker.volume
					speaker.connect("notify::volume", () => {
						if(!self.dragging) self.value=speaker.volume
					})
				}}
				onChangeValue={({value}) => {
					console.log(speaker.volume+"  :1")
					speaker.volume=value
					console.log(speaker.volume+"  :2")
				}} />
				  <slider widthRequest={200} />
				  <button onClicked={() => speaker.set_volume(0.5)} class="popover">
				   <label label="welij" />
				  </button>
				  <For each={streams}>
				  {(stream: AstalWp.Stream) => stream && (
					  <box>
					   <image iconName={createBinding(stream, "icon")} />
					   <label label={createBinding(stream, "name")} />
					  </box>
				  )}
				  </For>
				 </box>
				 </popover>
				</menubutton>
			)}}
		</With>
	)
}
function Taskbar() {
	const hyprland=AstalHyprland.get_default()
	const sorted = (arr: Array<AstalHyprland.Workspace>) => {
		return arr.filter((a) => !a.name.includes("special")).sort((a,b) => a.name - b.name)
	}
	const filtered = (arr: Array<AstalHyprland.Client>) => {
		let index=0
		while(index < arr.length){
			arr=arr.filter((a) => a.class!==arr[index].class || a===arr[index])
			index=index+1
		}
		return arr
	}
	const apps = new AstalApps.Apps()
	const icon = (name: String) => {
		if(name=="Spotify"){
			return "spotify-launcher"
		}else if(name=="thunar"){
			return "inode-directory"
		}else if(name=="naps2"){
			return "scanner"
		}else if(name=="dev.aylur.icon-browser"){
			return "application-x-executable"
		}else if(name=="org.darktable.darktable"){
			return "darktable"
		}else if(name=="resolve"){
			return "DaVinci-Resolve"
		}else if(name=="blueman-manager"){
			return "blueman"
		}else if(name=="blueman-adapters"){
			return "blueman-device"
		}else if(name=="md.obsidian.Obsidian"){
			return "obsidian"
		}else if(name=="nm-connection-editor"){
			return "preferences-system-network"
		}else{
			return name
		}
	}
	const activeWorkspace=createBinding(hyprland, "focused-workspace")


	return (
		<With value={activeWorkspace}>
		{(activeWorkspace) => activeWorkspace && (
		<box spacing="3">
		 <For each={createBinding(hyprland, "workspaces")(sorted)}>
		 {(workspace: AstalHyprland.Workspace) => {
			 const active=() => {
				 if(workspace.name==activeWorkspace.name){
					 return "active island island_left island_right bar"
				 }else{
					 return "island island_left island_right bar"
				 }
			 }
			 const spacing=() => {
				 if(workspace.name==activeWorkspace.name){
					 return 5
				 }else{
					 return 3
				 }
			 }
			 return (
			 <button onClicked = {() => workspace.focus()} class={active()}>
			 <box orientation = {Gtk.Orientation.HORIZONTAL} spacing = {spacing()}>
			 <label label={workspace.name} />
			 <For each={createBinding(workspace, "clients")(filtered)}>
			 {(client: AstalHyprland.Client) => {
				 const [app] = apps.exact_query(client.class)
				 return (
				 <box>
				 <image iconName = {createBinding(client, "class")(icon)}/>
				 </box>
			 )}}
			 </For>
			 </box>
			 </button>
		 )}}
		 </For>
		</box>
		)}
		</With>
	)
}
function Players() {
	const mpris = AstalMpris.get_default()
	const apps = new AstalApps.Apps()
	const players = createBinding(mpris, "players")

	return (
		<Adw.Clamp maximumSize={500}>
		<box spacing = {8}>
		 <For each={players}>
		    {(player) => {
			    const [app] = apps.exact_query(player.entry)
			    return (
				    <Adw.Clamp maximumSize={270}>
				    <box class="island">
				     <button onClicked={() => console.log("clicked")} class="bar">
				      <box spacing={3}>
				       <image file={createBinding(player, "coverArt")} />
				       <label label={createBinding(player, "title")} ellipsize={Pango.EllipsizeMode.END}/>
				       <label label={player.entry} visible={false} />
				      </box>
				     </button>
				     <button onClicked={() => {player.play_pause()}} visible={createBinding(player, "can-control")}
				     class="bar">
				     <box>
				      <image iconName={"media-playback-start-symbolic"}
				      visible={createBinding(player, "playbackStatus")((s) => s!==AstalMpris.PlaybackStatus.PLAYING)}/>
				      <image iconName={"media-playback-pause-symbolic"}
				      visible={createBinding(player, "playbackStatus")((s) => s===AstalMpris.PlaybackStatus.PLAYING)}/>
				     </box>
				     </button>
				     <button onClicked={() => {player.next()}} visible={createBinding(player, "can-go-next")} class="bar">
				      <image iconName={"media-skip-forward-symbolic"}/>
				     </button>
				    </box>
				    </Adw.Clamp>
			    )
		    }}
		 </For>
		</box>
		</Adw.Clamp>
	)
}

function Tray() {
	const tray = AstalTray.get_default()
	const items = createBinding(tray, "items")

	const init = (btn: Gtk.Menubutton, item: AstalTray.TrayItem) => {
		btn.menuModel=item.menuModel
		btn.insert_action_group("dbusmenu", item.actionGroup)
		btn.direction=Gtk.ArrowType.LEFT
		item.connect("notify::action-group", () => {
			btn.insert_action_group("dbusmenu", item.actionGroup)
		})
		const popover=btn.get_popover()
		if(popover){
			popover.has_arrow=false
			popover.valign=Gtk.Align.START
		}
	}

	return (
		<menubutton class="bar">
		 <image iconName={"focus-legacy-systray-symbolic"}/>
		 <popover has-arrow={false} class="bar">
		  <box orientation={Gtk.Orientation.VERTICAL}>
		   <For each={items}>
		    {(item) => (
			    <menubutton $={(self) => init(self, item)} class={"popover"}>
			    <box spacing={4} class="test">
			     <image gicon={createBinding(item, "gicon")} />
			     <label label={createBinding(item, "title")} />
			    </box>
			    </menubutton>
		    )}
		   </For>
		  </box>
		 </popover>
		</menubutton>
	)
}
function Bluetooth () {
	const bluetooth = AstalBluetooth.get_default()
	const devices = createBinding(bluetooth, "devices")
	const bluetoothIcon = () => {
		if(createBinding(bluetooth, "is_powered")) return "bluetooth-symbolic"
		else return "bluetooth-disabled-symbolic"
	}
	return (
		<menubutton class="bar" visible={createBinding(bluetooth, "is_powered")}>
		 <image iconName={createBinding(bluetooth, "is_powered")((val) => {
		 if(val) return "bluetooth-symbolic"
		 return "bluetooth-disabled-symbolic"})} />
		 <popover has-arrow={false} class="bar">
		 <box orientation={Gtk.Orientation.VERTICAL}>
		  <For each={devices}>
		  {(device) => (
			  <box>
			   <image iconName={device.icon+"-symbolic"} />
			   <label label={device.name} />
			   <label label={device.icon} />
			  </box>
		  )}
		  </For>
		 </box>
		 </popover>
		</menubutton>
	)
}
