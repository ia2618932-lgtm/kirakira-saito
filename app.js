const $ = id => document.getElementById(id);
let selectedFile = null;
let supabaseClient = null;

function configured() {
  return window.SUPABASE_URL && window.SUPABASE_ANON_KEY &&
    !window.SUPABASE_URL.includes("YOUR-PROJECT") &&
    !window.SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function dateLabel(value) {
  return new Date(value).toLocaleString("ja-JP", {dateStyle:"medium",timeStyle:"short"});
}
function setStatus(message) { $("status").textContent = message; }

async function loadMemos() {
  const { data, error } = await supabaseClient
    .from("memos").select("id,nickname,body,image_url,created_at")
    .order("created_at", {ascending:false}).limit(100);
  if (error) throw error;
  renderMemos(data || []);
}
function renderMemos(memos) {
  $("memoCount").textContent = `${memos.length} MEMOS`;
  $("emptyState").hidden = memos.length !== 0;
  $("memoList").innerHTML = memos.map(m => `
    <article class="memo-card">
      <div class="memo-meta"><span class="memo-author">♡ ${escapeHtml(m.nickname || "anonymous")}</span><span>·</span><time>${dateLabel(m.created_at)}</time></div>
      ${m.body ? `<p class="memo-text">${escapeHtml(m.body)}</p>` : ""}
      ${m.image_url ? `<img class="memo-image" src="${escapeHtml(m.image_url)}" alt="添付画像" loading="lazy">` : ""}
    </article>`).join("");
}
function resetImage() {
  selectedFile = null;
  $("imageInput").value = "";
  $("imageName").textContent = "画像は1枚まで・8MB以下";
  $("previewWrap").hidden = true;
  $("imagePreview").removeAttribute("src");
}
$("imageInput").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) { alert("画像ファイルを選んでね！"); resetImage(); return; }
  if (file.size > 8 * 1024 * 1024) { alert("画像は8MB以下にしてね！"); resetImage(); return; }
  selectedFile = file;
  $("imagePreview").src = URL.createObjectURL(file);
  $("previewWrap").hidden = false;
  $("imageName").textContent = file.name;
});
$("removeImage").addEventListener("click", resetImage);

async function postMemo() {
  const body = $("memoText").value.trim();
  const nickname = $("nickname").value.trim() || "anonymous";
  if (!body && !selectedFile) { alert("メモか画像を入れてね ♡"); return; }
  const button = $("postButton");
  button.disabled = true;
  button.textContent = "SENDING...";
  setStatus("投稿中だよ…");
  try {
    let imageUrl = null;
    if (selectedFile) {
      const ext = (selectedFile.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabaseClient.storage.from("memo-images")
        .upload(path, selectedFile, {cacheControl:"3600", upsert:false, contentType:selectedFile.type});
      if (uploadError) throw uploadError;
      const { data } = supabaseClient.storage.from("memo-images").getPublicUrl(path);
      imageUrl = data.publicUrl;
    }
    const { error } = await supabaseClient.from("memos").insert({
      nickname: nickname.slice(0,24), body: body.slice(0,2000), image_url: imageUrl
    });
    if (error) throw error;
    $("memoText").value = "";
    resetImage();
    setStatus("投稿できたよ！♡");
    await loadMemos();
  } catch (error) {
    console.error(error);
    setStatus("投稿できなかったよ。設定や通信を確認してね。");
    alert("投稿に失敗したよ。\n" + (error.message || "Supabaseの設定を確認してね。"));
  } finally {
    button.disabled = false;
    button.textContent = "POST ✧";
  }
}
$("postButton").addEventListener("click", postMemo);

async function start() {
  if (!configured() || !window.supabase) {
    $("setupWarning").hidden = false;
    $("memoCount").textContent = "NOT SET";
    setStatus("公開設定がまだだよ。README.txt の手順を進めてね。");
    $("postButton").disabled = true;
    return;
  }
  supabaseClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  try {
    await loadMemos();
    setStatus("最新のメモを表示中だよ ♡");
    supabaseClient.channel("public-memos")
      .on("postgres_changes", {event:"*",schema:"public",table:"memos"}, () => loadMemos().catch(console.error))
      .subscribe();
  } catch (error) {
    console.error(error);
    setStatus("読み込みに失敗したよ。SupabaseのSQL設定を確認してね。");
  }
}
start();
