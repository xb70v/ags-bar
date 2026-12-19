import { createBinding, For, This } from "ags"
import app from "ags/gtk4/app"
import style from "./style.scss"
import Bar from "./widget/Bar"
import Notifications from "./widget/Notifications"

app.start({
  gtkTheme: "Materia",
  css: style,
  main() {
	  const monitors = createBinding(app, "monitors")

	  return (
		  <For each={monitors}>
		   {(monitor) => (
			   <This this={app}>
			    <Bar gdkmonitor={monitor} />
			    <Notifications gdkmonitor={monitor} />
			   </This>
		   )}
		  </For>
	  )
  },
})
