# Apple Health into Life RPG: the Shortcut

A web app cannot read Apple Health itself. This Shortcut on your iPhone reads today's steps and last night's sleep and sends them to Life RPG's online store. The app then clears the Health quests by itself.

**Before you start:** open Life RPG from its home-screen icon and sign in there (Settings › Account). Then **Settings › Apple Health › Open** shows two buttons you need below: **Copy key** (your Shortcut key) and **Copy anon key**.

## 1. Make the Shortcut (about 10 minutes)
Open **Shortcuts** › **+** › name it **Life RPG Health** (exactly this name: the app's "Run Shortcut now" button starts it by name).

Add these actions in order (type each name in the search box at the bottom):

1. **Date** (leave it on *Current Date*).
2. **Format Date**: Date Format **Custom**, Format String `yyyy-MM-dd`.
3. **Set Variable**: name it `Day`.
4. **Find Health Samples**: Type **Steps**, filter *Start Date is today*.
5. **Calculate Statistics**: **Sum**.
6. **Set Variable**: name it `Steps`.
7. **Find Health Samples**: Type **Sleep**, filter *Start Date is in the last 1 days*, and *Value is*:
   - with an Apple Watch: **Core**, **Deep** and **REM** (choose *Any* of the filters);
   - without an Apple Watch: **In Bed**.
8. **Get Details of Health Sample**: **Duration**.
9. **Calculate Statistics**: **Sum**.
10. **Calculate**: ÷ `60`.
11. **Round Number**: to Ones Place.
12. **Set Variable**: name it `Sleep`.
13. **Get Contents of URL**:
    - URL: `https://wajszwkzsngapxlteyrq.supabase.co/rest/v1/rpc/post_health`
    - Method: **POST**
    - Headers (two):
      - `apikey` = paste the **anon key** (Life RPG › Copy anon key)
      - `Content-Type` = `application/json`
    - Request Body: **JSON**, four fields:
      | Key | Type | Value |
      |---|---|---|
      | `key` | Text | paste your **Shortcut key** (Life RPG › Copy key) |
      | `day` | Text | the variable *Day* |
      | `steps` | Number | the variable *Steps* |
      | `sleep_min` | Number | the variable *Sleep* |
14. **Show Notification**: *Contents of URL*. It says `ok` when it worked.

**Try it:** tap ▶ once and allow Health access when it asks (Steps and Sleep). Then in Life RPG, **Settings › Apple Health › Open** shows the steps and the sleep.
- Sleep looks wrong (a few minutes, or hundreds of hours)? Tell Night Shift: the ÷ 60 in action 10 is then the wrong way round.
- The notification shows an error instead of `ok`? Send Night Shift the text.

## 2. Let it run by itself
Shortcuts › **Automation** › **+** › **Time of Day**:
- **07:00**, Daily › Run **Life RPG Health** › **Run Immediately** (not "Ask Before Running"), and *Notify When Run* off.
- Make a second one at **21:00** the same way, so the evening steps count too.

## Good to know
- **Health is only readable while the phone is unlocked.** If the 07:00 run happens while the phone is locked, it may send nothing. The app's **Run Shortcut now** button (Settings › Apple Health) starts it by hand, so one tap after unlocking always works.
- A number the Shortcut leaves out keeps the one sent before. Only today and the 7 days before are accepted.
- The key only lets the Shortcut send Health numbers. It cannot read anything. If it is ever shared, ask Night Shift for a new one (the app has no button for that yet), and paste it into action 13.
- Checked on 23 Dec against the real online store: the call needs only the `apikey` and `Content-Type` headers (without `Content-Type` it is refused).
