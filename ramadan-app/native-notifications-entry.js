import { LocalNotifications } from '@capacitor/local-notifications';
window.RamadanNativeNotifications = {
  async requestPermission() {
    let p = await LocalNotifications.checkPermissions();
    if (p.display !== 'granted') p = await LocalNotifications.requestPermissions();
    if (p.display !== 'granted') throw new Error('Android notification permission was not granted.');
    return p;
  },
  async cancelAll() {
    const notifications = Array.from({ length: 40 }, (_, i) => ({ id: 7200 + i }));
    try { await LocalNotifications.cancel({ notifications }); } catch (_) {}
  },
  async schedule(jobs) {
    await this.requestPermission();
    await this.cancelAll();
    if (!jobs.length) return;
    await LocalNotifications.schedule({
      notifications: jobs.slice(0, 20).map((j, i) => ({
        id: 7200 + i,
        title: j.title,
        body: j.body,
        schedule: { at: new Date(j.scheduled_at), allowWhileIdle: true },
        sound: null,
        smallIcon: 'ic_stat_icon_config_sample',
        actionTypeId: '',
        extra: { url: './' }
      }))
    });
  },
  async test() {
    await this.requestPermission();
    await LocalNotifications.schedule({ notifications: [{
      id: 7299, title: 'Ramadan Companion test',
      body: 'Android local notifications are working.',
      schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true }
    }] });
  }
};
