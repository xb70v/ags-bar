import {Astal, Gtk, Gdk} from "ags/gtk4"
import {For, With, createBinding} from "ags"
import AstalHyprland from "gi://AstalHyprland"
import AstalApps from "gi://AstalApps"



export default function Taskbar() {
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
		}else if(name=="fusion360.exe"){
			return "6BF2_Fusion360.0"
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
			 <box orientation = {Gtk.Orientation.HORIZONTAL} spacing = {spacing()} class = {active()}>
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
		 )}}
		 </For>
		</box>
		)}
		</With>
	)
}
