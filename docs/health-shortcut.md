# Apple Health into Life RPG: the Shortcut

A web app cannot read Apple Health itself. This Shortcut on your iPhone reads today's numbers and sends them to Life RPG's database. The app then clears the Health quests by itself (steps, sleep, workout, mindful minutes).

Made once, in about 10 minutes. Wherever you see `<project-ref>` and `<anon-key>`, use the values from Life RPG: **Settings › Apple Health** shows them, with your **Shortcut key**, each with a Copy button.

## 1. Make the Shortcut
Open **Shortcuts** › **+** › name it **Life RPG Health** (exactly this name: the app's Sync button starts it by name).

Add these actions in order (search for each by name):

1. **Date** › Current Date. Then **Format Date**: Custom, `yyyy-MM-dd`. Rename the result *Day* (tap it › Rename).
2. **Find Health Samples** › Type **Steps**, *Start Date is today*. Then **Calculate Statistics** › **Sum** of the samples. Rename *Steps*.
3. **Find Health Samples** › Type **Sleep**, *Start Date is in the last 1 days*, *Value is Asleep* (on iOS 16 and later also add Core, Deep and REM with "Any of"). Then **Get Details of Health Samples** › **Duration**. Then **Calculate Statistics** › **Sum**. Then **Calculate**: ÷ 60 (the sum is in seconds), and **Round Number** to ones. Rename *Sleep*.
4. **Find Health Samples** › Type **Exercise Minutes**, *Start Date is today*. **Calculate Statistics** › **Sum**. Rename *Workout*.
5. **Find Health Samples** › Type **Mindful Minutes**, *Start Date is today*. **Get Details** › **Duration**, **Calculate Statistics** › **Sum**, **Calculate** ÷ 60, **Round Number**. Rename *Mindful*.
6. **Get Contents of URL**:
   - URL: `https://<project-ref>.supabase.co/rest/v1/rpc/post_health`
   - Method: **POST**
   - Headers: `apikey` = `<anon-key>` · `Authorization` = `Bearer <anon-key>` · `Content-Type` = `application/json`
   - Request Body: **JSON**, with these fields:
     | Key | Type | Value |
     |---|---|---|
     | `key` | Text | your Shortcut key |
     | `day` | Text | *Day* |
     | `steps` | Number | *Steps* |
     | `sleep_min` | Number | *Sleep* |
     | `workout_min` | Number | *Workout* |
     | `mindful_min` | Number | *Mindful* |
7. Optional: **Show Notification** with *Contents of URL*. It says `"ok"` when it worked.

Tap ▶ once to try it. Allow Health access when it asks (Steps, Sleep, Exercise Minutes, Mindful Minutes). In Life RPG, tap **Sync**: the Health quests show the numbers.

## 2. Let it run by itself
Shortcuts › **Automation** › **+** › **Time of Day**:
- **07:00**, Daily › Run **Life RPG Health** › **Run Immediately** (not "Ask Before Running"), and *Notify When Run* off.
- Make a second one at **21:00**, the same way, so the evening steps count too.

## Good to know
- **Health is only readable while the phone is unlocked.** If the 07:00 run happens while the phone is locked, it may send nothing. The app's **Sync** button starts the Shortcut by hand, so one tap after unlocking always works.
- A number the Shortcut leaves out keeps the one sent before.
- The key only lets the Shortcut send Health numbers. It cannot read anything. If it is ever shared, make a new one in **Settings › Apple Health › New key**, and paste it into step 6.
- Only today and the 7 days before are accepted.
