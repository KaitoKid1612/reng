import assert from "node:assert/strict";
import { test } from "node:test";

import { isKnownPushEndpoint } from "@/lib/notifications/push-endpoint";

test("browser push endpoints of the known push services are accepted", () => {
  for (const endpoint of [
    "https://fcm.googleapis.com/fcm/send/abc:APA91b",
    "https://android.googleapis.com/gcm/send/abc",
    "https://updates.push.services.mozilla.com/wpush/v2/gAAAA",
    "https://wns2-sg2p.notify.windows.com/w/?token=BQYAAA",
    "https://web.push.apple.com/QGuQyavXutnMH",
  ]) {
    assert.equal(isKnownPushEndpoint(endpoint), true, endpoint);
  }
});

test("any other host, scheme, port or look-alike is refused", () => {
  for (const endpoint of [
    "https://attacker.example/x",
    "http://fcm.googleapis.com/fcm/send/abc",
    "https://fcm.googleapis.com:8443/fcm/send/abc",
    "https://user:pass@fcm.googleapis.com/fcm/send/abc",
    "https://fcm.googleapis.com.attacker.example/x",
    "https://evilpush.apple.com.example/x",
    "https://notpush.apple.com/x",
    "not a url",
  ]) {
    assert.equal(isKnownPushEndpoint(endpoint), false, endpoint);
  }
});
