FROM mcr.microsoft.com/devcontainers/dotnet:3-11.0

# 日本語フォント (Marp PDF/画像出力の文字化け防止) と Headless Chrome (Codespaces amd64 用)
RUN apt-get update && export DEBIAN_FRONTEND=noninteractive \
    && apt-get install -y --no-install-recommends \
       ca-certificates curl gnupg fonts-noto-cjk \
    && if [ "$(dpkg --print-architecture)" = "amd64" ]; then \
         curl -fsSL https://dl.google.com/linux/linux_signing_key.pub \
           | gpg --dearmor -o /usr/share/keyrings/google-chrome.gpg \
         && echo "deb [arch=amd64 signed-by=/usr/share/keyrings/google-chrome.gpg] https://dl.google.com/linux/chrome/deb/ stable main" \
           > /etc/apt/sources.list.d/google-chrome.list \
         && apt-get update \
         && apt-get install -y --no-install-recommends google-chrome-stable; \
       fi \
    && fc-cache -fv \
    && apt-get clean -y && rm -rf /var/lib/apt/lists/*

# コンテナ内で Marp CLI (PDF/PPTX 出力) が Headless Chrome を安定起動できるようにする
ENV CHROME_NO_SANDBOX=1
