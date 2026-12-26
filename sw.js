self.addEventListener("push", event => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = {
      title: "UEBRA Familias",
      body: event.data
        ? event.data.text()
        : "Tiene una nueva notificación."
    };
  }

  const title = data.title || "UEBRA Familias";

  const options = {
    body: data.body || "Tiene una nueva notificación.",
    icon: "NEW%20LOGO.png",
    badge: "NEW%20LOGO.png",
    data: {
      url: data.url || "./"
    },
    tag: /calificaci[oó]n|evaluaci[oó]n confirmada|aporte de proyecto/i.test(title)
      ? (data.id ? "calificacion-"+data.id : "calificacion-"+Date.now()+"-"+Math.random().toString(36).slice(2))
      : (data.tag || "uebra-familias"),
    renotify: true
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});


self.addEventListener("notificationclick", event => {
  event.notification.close();

  const appBase =
    new URL("./", self.registration.scope);

  const receivedUrl =
    event.notification.data?.url || "./";

  const target =
    new URL(receivedUrl, appBase).href;

  event.waitUntil(
    clients
      .matchAll({
        type: "window",
        includeUncontrolled: true
      })
      .then(async list => {

        for (const client of list) {

          if (
            client.url.startsWith(
              self.registration.scope
            )
          ) {
            await client.navigate(target);
            return client.focus();
          }
        }

        return clients.openWindow(target);
      })
  );
});
