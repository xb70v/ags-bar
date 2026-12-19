import {Astal, Gtk, Gdk} from "ags/gtk4"
import {For, With, createBinding} from "ags"
import AstalNetwork from "gi://AstalNetwork"


export default function Network(){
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
