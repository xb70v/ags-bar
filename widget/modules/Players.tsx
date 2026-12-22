import {Astal, Gtk, Gdk} from "ags/gtk4"
import {For, createBinding} from "ags"
import Adw from "gi://Adw"
import Pango from "gi://Pango"
import AstalMpris from "gi://AstalMpris"
import AstalApps from "gi://AstalApps"


export default function Players() {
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
