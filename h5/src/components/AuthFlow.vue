<script setup lang="ts">
import { computed, nextTick, ref, onMounted, onBeforeUnmount } from "vue";
import { image, t, request, snapshot, type Mood } from "../services/state";
import { useTask } from "../composables/task";
import { waitForPresentation } from "../composables/loadingTime";
import { emailKey, validateCredentials } from "../business/rules";
import TouchButton from "./TouchButton.vue";
import PageHeader from "./PageHeader.vue";
import ScreenTransition from './ScreenTransition.vue';
import LegalSheet from "./LegalSheet.vue";
import TaskStatus from "./TaskStatus.vue";
import WeatherGrid from "./WeatherGrid.vue";
const props = defineProps<{ page: string }>();
const emit = defineEmits<{ navigate: [string]; navigationPending: [boolean] }>();
const { busy, error, uncertain, run, cancel } = useTask();
const preparingCredentials = ref(false);
const p = snapshot.value?.pending;
const characterStrip = ref<HTMLElement>();
let characterScrollTimer: ReturnType<typeof setTimeout> | undefined;
const email = ref(
    props.page === "form" ? (snapshot.value?.emailDraft ?? "") : "",
  ),
  password = ref(""),
  nickname = ref(p?.nickname ?? ""),
  avatar = ref(p?.avatarID ?? "moon_dreamer"),
  adult = ref(p?.adult ?? false),
  mood = ref<Mood | null>(p?.mood ?? null),
  code = ref(p?.codeDraft ?? "");
const passwordInput = ref<HTMLInputElement>();
const passwordVisible = ref(false);
const eula = ref(false),
  legal = ref<string | null>(null),
  now = ref(Date.now()),
  pendingAction = ref<null | (() => void)>(null);
// Link ranges are display-only; business state stays the independent adult checkbox.
const declarationParts = computed(() => {
  const text = t("profile.declaration");
  const links = [
    { text: t("profile.guidelinesLink"), target: "terms" },
    { text: t("profile.privacyLink"), target: "privacy" },
  ]
    .map((link) => ({ ...link, at: text.indexOf(link.text) }))
    .filter((link) => link.at >= 0)
    .sort((a, b) => a.at - b.at);
  const parts: { text: string; target?: string }[] = [];
  let cursor = 0;
  for (const link of links) {
    if (link.at < cursor) continue;
    if (link.at > cursor) parts.push({ text: text.slice(cursor, link.at) });
    parts.push(link);
    cursor = link.at + link.text.length;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor) });
  return parts;
});
const clock = setInterval(() => (now.value = Date.now()), 1000);
onBeforeUnmount(() => {
  clearInterval(clock);
  password.value = "";
});
const remaining = computed(() =>
  Math.max(
    0,
    Math.ceil(((snapshot.value?.pending?.resendAt ?? 0) - now.value) / 1000),
  ),
);
const titleKey: Record<string, string> = {
  login: "nav.login",
  form: "register.nav",
  code: "verify.nav",
  verified: "verified.nav",
  profile: "profile.nav",
  weather: "mood.nav",
};
const dark = computed(
  () => props.page === "profile" || props.page === "weather",
);
onMounted(() => {
  if (props.page === "welcome" && !snapshot.value?.consent) eula.value = true;
  if (characterStrip.value)
    characterStrip.value.scrollLeft = p?.characterScrollOffset ?? 0;
});
onBeforeUnmount(() => clearTimeout(characterScrollTimer));
function requireConsent(action: () => void) {
  if (snapshot.value?.consent) action();
  else {
    pendingAction.value = action;
    eula.value = true;
  }
}
let afterConsent: (() => void) | null = null;
function agreed() {
  // 等协议面板收起后再执行原来的登录或注册入口。
  afterConsent = pendingAction.value;
}
function continueAfterDismiss() {
  const action = afterConsent;
  afterConsent = null;
  action?.();
}
async function register() {
  await run((s) => request("registration.open", {}, s));
  if (!error.value)
    emit(
      "navigate",
      snapshot.value?.route === "welcome"
        ? "form"
        : (snapshot.value?.route ?? "form"),
    );
}
async function togglePasswordVisibility() {
  const input = passwordInput.value;
  passwordVisible.value = !passwordVisible.value;
  if (!input || document.activeElement !== input) return;

  const { selectionStart, selectionEnd, selectionDirection } = input;
  await nextTick();
  if (document.activeElement !== input || selectionStart === null || selectionEnd === null) return;
  input.setSelectionRange(selectionStart, selectionEnd, selectionDirection ?? "none");
}

async function submit() {
  await run(async (signal) => {
    document.activeElement instanceof HTMLElement &&
      document.activeElement.blur();
    if (props.page === "login" || props.page === "form") {
      const registration = props.page === "form";
      const credentials = { email: email.value, password: password.value };
      validateCredentials(emailKey(credentials.email), credentials.password, registration);
      const deadline = performance.now() + 400;
      preparingCredentials.value = true;
      try {
        await drafts;
        await waitForPresentation(deadline, signal);
      } finally {
        if (!signal.aborted) preparingCredentials.value = false;
      }
      if (signal.aborted) return;
      await request(registration ? "registration.begin" : "login", credentials, signal);
      password.value = "";
      return;
    }
    await drafts;
    if (props.page === "code")
      await request("registration.verify", { code: code.value }, signal);
    else if (props.page === "verified")
      await request("registration.stage", { stage: "profile" }, signal);
    else if (props.page === "profile")
      await request(
        "registration.profile",
        {
          nickname: nickname.value,
          avatarID: avatar.value,
          adult: adult.value,
        },
        signal,
      );
    else if (props.page === "weather") {
      if (!mood.value) {
        error.value = "mood.required";
        return;
      }
      await request("registration.mood", { mood: mood.value }, signal);
      await request("registration.finish", {}, signal);
    }
  });
}
async function back() {
  if (preparingCredentials.value) {
    preparingCredentials.value = false;
    cancel("beforeDispatch");
  }
  if (legal.value) {
    legal.value = null;
    return;
  }
  if (props.page === "login") {
    emit("navigate", "welcome");
    return;
  }
  if (props.page === "form") await leaveRegistration("welcome");
  else if (props.page === "verified") await leaveRegistration("login");
  else await leaveRegistration();
}
// Serialize draft writes; each request captures its original registration context in state.request.
let drafts = Promise.resolve(),
  disposed = false,
  leaving = false;
onBeforeUnmount(() => (disposed = true));
function draft(method: string, params: unknown) {
  if (leaving) return;
  drafts = drafts
    .then(async () => {
      if (disposed) return;
      await request(method, params);
    })
    .catch(() => {
      if (!disposed) error.value = "save.failed";
    });
}
async function leaveRegistration(target?: string) {
  if (busy.value || uncertain.value) return;
  leaving = true;
  clearTimeout(characterScrollTimer);
  if (target) emit("navigationPending", true);
  try {
    const result = await run(async (signal) => {
      await drafts;
      return request("registration.leave", { page: props.page }, signal);
    });
    if (result && target) emit("navigate", target);
  } finally {
    leaving = false;
    if (target) emit("navigationPending", false);
  }
}
async function openLogin() {
  await leaveRegistration("login");
}
function profileDraft() {
  draft("registration.profileDraft", {
    nickname: nickname.value,
    avatarID: avatar.value,
    adult: adult.value,
    scrollOffset:
      characterStrip.value?.scrollLeft ?? p?.characterScrollOffset ?? 0,
  });
}
function characterScrolled() {
  clearTimeout(characterScrollTimer);
  characterScrollTimer = setTimeout(profileDraft, 150);
}
function codeChanged(event: Event) {
  const input = event.target as HTMLInputElement;
  code.value = input.value.replace(/\D/g, "").slice(0, 6);
  input.value = code.value;
  draft("registration.codeDraft", { code: code.value });
}
function firstMoodChanged(value: Mood) {
  mood.value = value;
  draft("registration.mood", { mood: value });
}
async function resend() {
  const next = await run((s) => request("registration.resend", {}, s));
  if (next) code.value = next.pending?.codeDraft ?? "";
}
</script>
<template>
  <ScreenTransition :kind="legal ? 'push' : 'pop'">
  <section :key="legal ?? 'auth'"
    class="page auth-page"
    :class="{
      dark,
      'welcome-page': page === 'welcome',
      'profile-page': page === 'profile',
      'weather-page': page === 'weather',
    }"
  >
    <template v-if="legal"
      ><PageHeader :title="t(legal)" back @back="legal = null" />
      <article class="legal-document">
        {{ t(legal + ".body") }}
      </article></template
    >
    <template v-else>
      <PageHeader
        :brand="page === 'welcome'"
        :title="t(titleKey[page] ?? '')"
        :back="page !== 'welcome'"
        :eula="page === 'welcome'"
        :step="
          page === 'profile' ? '1/2' : page === 'weather' ? '2/2' : undefined
        "
        :busy="busy && !preparingCredentials"
        @back="back"
        @eula="eula = true"
      />
      <div v-if="page === 'welcome'" class="welcome-content">
        <img
          class="welcome-character"
          :src="image('WelcomeCharacter')"
          alt=""
          draggable="false"
        />
        <h2>{{ t("welcome.title") }}</h2>
        <p class="welcome-subtitle">{{ t("welcome.subtitle") }}</p>
        <TouchButton
          kind="primary"
          data-testid="welcome.create"
          :busy="busy"
          @activate="requireConsent(register)"
          >{{ t("signin") }}</TouchButton
        >
        <p class="adult-note">{{ t("adult") }}</p>
        <TouchButton
          class="account-link"
          data-testid="welcome.login"
          :disabled="busy"
          @activate="requireConsent(() => emit('navigate', 'login'))"
          >{{ t("existing") }}</TouchButton
        >

      </div>
      <form
        v-else-if="page === 'login' || page === 'form'"
        class="auth-form"
        :class="{ 'register-form': page === 'form' }"
        @submit.prevent="submit"
      >
        <h2>{{ t(page === "login" ? "login.title" : "register.title") }}</h2>
        <p class="auth-subtitle">
          {{ t(page === "login" ? "login.subtitle" : "register.subtitle") }}
        </p>
        <img
          v-if="page === 'login'"
          class="auth-cloud"
          :src="image('AuthCloud')"
          alt=""
        />
        <div class="fields">
          <label for="auth-email">{{ t("email") }}</label
          ><input
            id="auth-email"
            v-model="email"
            :disabled="busy"
            type="email"
            inputmode="email"
            autocomplete="username"
            autocapitalize="none"
            :spellcheck="false"
            :placeholder="t(page === 'login' ? 'login.emailPlaceholder' : 'register.emailPlaceholder')"
            :data-testid="page === 'login' ? 'login.email' : 'register.email'"
            @input="page === 'form' && draft('registration.email', { email })"
            @keydown.enter.prevent="
              ($event.target as HTMLElement)
                .closest('form')
                ?.querySelector<HTMLInputElement>('#auth-password')
                ?.focus()
            "
          />
          <label for="auth-password">{{ t("password") }}</label>
          <div class="auth-password-field">
            <input
              id="auth-password"
              ref="passwordInput"
              v-model="password"
              :type="passwordVisible ? 'text' : 'password'"
              :disabled="busy"
              :autocomplete="page === 'login' ? 'current-password' : 'new-password'"
              autocapitalize="none"
              autocorrect="off"
              :spellcheck="false"
              :placeholder="
                page === 'login' ? t('login.passwordPlaceholder') : t('register.passwordPlaceholder')
              "
              :data-testid="page === 'login' ? 'login.password' : 'register.password'"
              @keydown.enter.prevent="submit"
            />
            <TouchButton
              class="auth-password-toggle"
              :aria-label="t(passwordVisible ? 'password.hide' : 'password.show')"
              aria-controls="auth-password"
              :disabled="busy"
              data-testid="auth.password.toggle"
              @activate="togglePasswordVisibility"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  v-if="passwordVisible"
                  d="M3 3l18 18M10 5.2a12 12 0 0 1 2-.2c5.5 0 9 5 10 7a15 15 0 0 1-2.5 3.4M16 18.1a10 10 0 0 1-4 .9c-5.5 0-9-5-10-7a15 15 0 0 1 4.5-5.1M10 10a2.8 2.8 0 0 0 4 4"
                />
                <template v-else>
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                </template>
              </svg>
            </TouchButton>
          </div>
          <p v-if="page === 'form'" class="password-hint">
            {{ t("register.passwordHint") }}
          </p>
        </div>
        <TaskStatus
          :busy="busy"
          :error="error"
          :uncertain="uncertain"
          @cancel="cancel"
          @reload="() => run((s) => request('bootstrap', {}, s))"
        />
        <div class="auth-submit">
          <TouchButton
            kind="primary"
            :busy="busy"
            :data-testid="page === 'login' ? 'login.submit' : 'register.submit'"
            @activate="submit"
            >{{ t(page === "login" ? "login" : "register.send") }}</TouchButton
          >
          <TouchButton
            v-if="page === 'login'"
            :disabled="busy"
            @activate="register"
            >{{ t("new") }}</TouchButton
          ><TouchButton
            v-else
            data-testid="register.login"
            :disabled="busy || uncertain"
            @activate="openLogin"
            >{{ t("existing") }}</TouchButton
          >
        </div>
      </form>
      <form
        v-else-if="page === 'code'"
        class="auth-form code-form"
        @submit.prevent="submit"
      >
        <h2>{{ t("verify.title") }}</h2>
        <p class="auth-subtitle">
          {{ t("verify.instruction") }}<br /><strong>{{
            snapshot?.pending?.email
          }}</strong>
        </p>
        <div class="code-input">
          <label for="otp">{{ t("verify.codeLabel") }}</label>
          <div class="code-boxes">
            <span v-for="i in 6" :key="i">{{ code[i - 1] ?? "" }}</span
            ><input
              id="otp"
              :value="code"
              :disabled="busy"
              type="text"
              inputmode="numeric"
              autocomplete="one-time-code"
              pattern="[0-9]*"
              maxlength="6"
              :aria-label="t('verify.codeLabel')"
              data-testid="verify.code"
              @focus="($event.target as HTMLInputElement).select()"
              @input="codeChanged"
              @keydown.enter.prevent="submit"
            />
          </div>
          <p>{{ t("verify.validity") }}</p>
        </div>
        <TouchButton
          :disabled="busy || remaining > 0"
          data-testid="verify.resend"
          @activate="resend"
          >{{
            remaining > 0 ? t("verify.resendIn", remaining) : t("verify.resend")
          }}</TouchButton
        >
        <p class="local-note">{{ t("verify.localOnly") }}</p>
        <TaskStatus
          :busy="busy"
          :error="error"
          :uncertain="uncertain"
          @cancel="cancel"
          @reload="() => run((s) => request('bootstrap', {}, s))"
        />
        <div class="auth-submit">
          <TouchButton
            kind="primary"
            :busy="busy"
            :disabled="code.length !== 6"
            data-testid="verify.submit"
            @activate="submit"
            >{{ t("verify.submit") }}</TouchButton
          >
        </div>
      </form>
      <div v-else-if="page === 'verified'" class="auth-form verified-form">
        <h2>{{ t("verified.title") }}</h2>
        <p class="auth-subtitle">{{ t("verified.subtitle") }}</p>
        <img class="auth-cloud" :src="image('AuthCloud')" alt="" />
        <h3>{{ t("verified.ready") }}</h3>
        <p>{{ t("verified.detail") }}</p>
        <div class="auth-submit">
          <TouchButton kind="primary" :busy="busy" @activate="submit">{{
            t("verified.profile")
          }}</TouchButton
          ><TouchButton :disabled="busy" @activate="back">{{
            t("verified.login")
          }}</TouchButton>
        </div>
      </div>
      <form
        v-else-if="page === 'profile'"
        class="profile-form"
        @submit.prevent="submit"
      >
        <h2>{{ t("profile.title") }}</h2>
        <p>{{ t("profile.subtitle") }}</p>
        <p>{{ t("profile.private") }}</p>
        <div
          ref="characterStrip"
          class="character-carousel"
          @scroll.passive="characterScrolled"
        >
          <TouchButton
            v-for="[id, asset] in [
              ['moon_dreamer', 'StarterMoon'],
              ['rain', 'StarterRain'],
              ['sunny', 'StarterSunny'],
              ['cloud_friend', 'StarterCloud'],
            ]"
            :key="id"
            class="character"
            :class="{ selected: avatar === id }"
            :aria-label="t('character.' + id)"
            :aria-pressed="avatar === id"
            :disabled="busy"
            :data-testid="'character.' + id"
            @activate="
              avatar = id;
              profileDraft();
            "
            ><img :src="image(asset)" alt=""
          /></TouchButton>
        </div>
        <label for="nickname">{{ t("profile.nickname") }}</label
        ><input
          id="nickname"
          v-model="nickname"
          :disabled="busy"
          autocomplete="nickname"
          :placeholder="t('profile.nicknamePlaceholder')"
          data-testid="profile.nickname"
          @input="profileDraft"
        />
        <p>{{ t("profile.changeLater") }}</p>
        <div class="adult-declaration">
          <input
            id="adult-declaration"
            v-model="adult"
            :disabled="busy"
            type="checkbox"
            :aria-label="t('profile.declaration')"
            data-testid="profile.adult"
            :style="{
              backgroundImage: adult
                ? `url('${image('AdultCheckbox')}')`
                : undefined,
            }"
            @change="profileDraft"
          />
          <span
            ><template v-for="(part, index) in declarationParts" :key="index"
              ><TouchButton
                v-if="part.target"
                @activate="legal = part.target"
                >{{ part.text }}</TouchButton
              ><label v-else for="adult-declaration">{{
                part.text
              }}</label></template
            ></span
          >
        </div>
        <TaskStatus
          :busy="busy"
          :error="error"
          :uncertain="uncertain"
          @cancel="cancel"
          @reload="() => run((s) => request('bootstrap', {}, s))"
        />
        <div class="profile-submit">
          <TouchButton
            kind="primary gradient"
            :busy="busy"
            data-testid="profile.next"
            @activate="submit"
            >{{ t("next") }}</TouchButton
          >
        </div>
      </form>
      <div v-else-if="page === 'weather'" class="weather-form">
        <h2>{{ t("mood.title") }}</h2>
        <p>{{ t("mood.subtitle") }}</p>
        <p>{{ t("mood.instruction") }}</p>
        <WeatherGrid
          :model-value="mood"
          :busy="busy"
          @update:model-value="firstMoodChanged"
        />
        <p class="weather-footnote">{{ t("mood.reassurance") }}</p>
        <TaskStatus
          :busy="busy"
          :error="error"
          :uncertain="uncertain"
          @cancel="cancel"
          @reload="() => run((s) => request('bootstrap', {}, s))"
        /><TouchButton
          kind="primary gradient"
          :busy="busy"
          :disabled="!mood"
          data-testid="weather.enter"
          @activate="submit"
          >{{ t("mood.enter") }}</TouchButton
        >
      </div>
      <TaskStatus
        v-if="page === 'welcome' || page === 'verified'"
        :busy="busy"
        :error="error"
        :uncertain="uncertain"
        @cancel="cancel"
        @reload="() => run((s) => request('bootstrap', {}, s))"
      />
    </template>
  </section>
  </ScreenTransition>
  <Teleport to="body">
    <ScreenTransition kind="sheet" @after-leave="continueAfterDismiss">
    <LegalSheet
      v-if="eula"
      @agree="agreed"
      @close="
        eula = false;
        pendingAction = null;
      "
    />
    </ScreenTransition>
  </Teleport>
</template>
