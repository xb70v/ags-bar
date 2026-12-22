import {Astal, Gtk, Gdk} from "ags/gtk4"
import {For, With, createBinding} from "ags"
import AstalWp from  "gi://AstalWp"

export default function Speaker(){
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
				<menubutton class="bar" visible={true/*createBinding(speaker, "mute")((s)=> !s)*/}>
				 <image iconName={createBinding(speaker, "volumeIcon")} />
				 <popover has-arrow={false} class="bar">
				 <box orientation={Gtk.Orientation.VERTICAL}>
				  <box>
				   <button onClicked = {() => speaker.set_mute(!speaker.get_mute())} >
				   <image iconName={createBinding(speaker, "volumeIcon")} />
				   </button>
				   <slider
				   widthRequest={200}
				   onChangeValue={({value}) => {
					   speaker.set_volume(value)
				   }}
				   onRealize={self => {
				   	self.value=speaker.volume
					speaker.connect("notify::volume", () => {
						if(!self.dragging) self.value=speaker.volume
					})
				   }}
				   >
				   </slider>
				  </box>
				  <For each={streams}>
				  {(stream: AstalWp.Stream) => stream && (
					<box orientation={Gtk.Orientation.VERTICAL}>
					  <box>
					   <image iconName={createBinding(stream, "icon")} />
					   <label label={createBinding(stream, "name")} />
					  </box>
					  <slider
					  onChangeValue={({value}) => {
					  	stream.set_volume(value)
					  }}
					  onRealize={self => {
					  	self.value=stream.volume
						stream.connect("notify::volume", () => {
							if(!self.dragging) self.value=speaker.volume
						})
					  }} />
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
