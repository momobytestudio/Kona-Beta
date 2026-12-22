const { GuildLanguage } = require('../data/models');

const LANGUAGES = Object.freeze({
    en: 'English',
    fil: 'Filipino',
    es: 'Spanish',
    pt: 'Portuguese',
    fr: 'French',
    de: 'German',
    ja: 'Japanese',
    ko: 'Korean',
    zh: 'Chinese (Simplified)',
    id: 'Indonesian'
});

const STRINGS = {
    en: { languageSet: 'This server language is now **{language}**.', languageCurrent: 'This server currently uses **{language}**.', languageInvalid: 'Unsupported language. Use `{prefix}language list` to see supported languages.', languageList: '**Supported languages**\n{languages}', languageUsage: 'Use `{prefix}language set <code>` or `{prefix}language list`.' },
    fil: { languageSet: 'Ang wika ng server na ito ay **{language}** na.', languageCurrent: 'Kasalukuyang ginagamit ng server na ito ang **{language}**.', languageInvalid: 'Hindi suportadong wika. Gamitin ang `{prefix}language list`.', languageList: '**Mga suportadong wika**\n{languages}', languageUsage: 'Gamitin ang `{prefix}language set <code>` o `{prefix}language list`.' },
    es: { languageSet: 'El idioma del servidor ahora es **{language}**.', languageCurrent: 'Este servidor usa actualmente **{language}**.', languageInvalid: 'Idioma no compatible. Usa `{prefix}language list`.', languageList: '**Idiomas disponibles**\n{languages}', languageUsage: 'Usa `{prefix}language set <code>` o `{prefix}language list`.' },
    pt: { languageSet: 'O idioma deste servidor agora é **{language}**.', languageCurrent: 'Este servidor usa **{language}**.', languageInvalid: 'Idioma não suportado. Use `{prefix}language list`.', languageList: '**Idiomas disponíveis**\n{languages}', languageUsage: 'Use `{prefix}language set <code>` ou `{prefix}language list`.' },
    fr: { languageSet: 'La langue de ce serveur est maintenant **{language}**.', languageCurrent: 'Ce serveur utilise actuellement **{language}**.', languageInvalid: 'Langue non prise en charge. Utilisez `{prefix}language list`.', languageList: '**Langues prises en charge**\n{languages}', languageUsage: 'Utilisez `{prefix}language set <code>` ou `{prefix}language list`.' },
    de: { languageSet: 'Die Serversprache ist jetzt **{language}**.', languageCurrent: 'Dieser Server verwendet derzeit **{language}**.', languageInvalid: 'Nicht unterstützte Sprache. Nutze `{prefix}language list`.', languageList: '**Unterstützte Sprachen**\n{languages}', languageUsage: 'Nutze `{prefix}language set <code>` oder `{prefix}language list`.' },
    ja: { languageSet: 'このサーバーの言語は **{language}** に設定されました。', languageCurrent: 'このサーバーの現在の言語は **{language}** です。', languageInvalid: '対応していない言語です。`{prefix}language list` を使用してください。', languageList: '**対応言語**\n{languages}', languageUsage: '`{prefix}language set <code>` または `{prefix}language list` を使用してください。' },
    ko: { languageSet: '이 서버의 언어가 **{language}**(으)로 설정되었습니다.', languageCurrent: '이 서버의 현재 언어는 **{language}**입니다.', languageInvalid: '지원하지 않는 언어입니다. `{prefix}language list`를 사용하세요.', languageList: '**지원 언어**\n{languages}', languageUsage: '`{prefix}language set <code>` 또는 `{prefix}language list`를 사용하세요.' },
    zh: { languageSet: '此服务器的语言现已设为 **{language}**。', languageCurrent: '此服务器当前使用 **{language}**。', languageInvalid: '不支持此语言。请使用 `{prefix}language list`。', languageList: '**支持的语言**\n{languages}', languageUsage: '请使用 `{prefix}language set <code>` 或 `{prefix}language list`。' },
    id: { languageSet: 'Bahasa server ini sekarang **{language}**.', languageCurrent: 'Server ini saat ini menggunakan **{language}**.', languageInvalid: 'Bahasa tidak didukung. Gunakan `{prefix}language list`.', languageList: '**Bahasa yang didukung**\n{languages}', languageUsage: 'Gunakan `{prefix}language set <code>` atau `{prefix}language list`.' }
};


Object.assign(STRINGS.en, { commandError: 'Something went wrong while running this command.' });
Object.assign(STRINGS.fil, { commandError: 'Nagkaroon ng problema habang pinapatakbo ang command na ito.' });
Object.assign(STRINGS.es, { commandError: 'Ocurrió un error al ejecutar este comando.' });
Object.assign(STRINGS.pt, { commandError: 'Ocorreu um erro ao executar este comando.' });
Object.assign(STRINGS.fr, { commandError: 'Une erreur est survenue lors de l’exécution de cette commande.' });
Object.assign(STRINGS.de, { commandError: 'Beim Ausführen dieses Befehls ist ein Fehler aufgetreten.' });
Object.assign(STRINGS.ja, { commandError: 'このコマンドの実行中にエラーが発生しました。' });
Object.assign(STRINGS.ko, { commandError: '이 명령어를 실행하는 중 오류가 발생했습니다.' });
Object.assign(STRINGS.zh, { commandError: '执行此命令时发生错误。' });
Object.assign(STRINGS.id, { commandError: 'Terjadi kesalahan saat menjalankan perintah ini.' });

const EXTRA_STRINGS = {
    "en": {
        "languagePermission": "You need Manage Server permission to change the server language.",
        "languageGuildOnly": "This command can only be used in a server.",
        "stickerGuildOnly": "This command can only be used inside a server.",
        "stickerUserPermission": "You need Manage Expressions permission to manage stickers.",
        "stickerBotPermission": "I need Manage Expressions permission to manage stickers.",
        "stickerRemoveUsage": "Usage: sticker remove <name-or-id>.",
        "stickerNotFound": "I could not find that sticker in this server.",
        "stickerRemoved": "Successfully removed **{name}**.",
        "stickerAdded": "Successfully added **{name}** to this server.",
        "stickerGifNote": "GIF converted to a static sticker using its first frame.",
        "stickerHelp": "Use sticker add <name> <https-image-url>, attach an image, or reply to an image with sticker add <name>.\nRemove one with sticker remove <name-or-id>."
    },
    "fil": {
        "languagePermission": "Kailangan mo ng Manage Server permission para palitan ang wika ng server.",
        "languageGuildOnly": "Magagamit lang ang command na ito sa isang server.",
        "stickerGuildOnly": "Magagamit lang ang command na ito sa loob ng server.",
        "stickerUserPermission": "Kailangan mo ng Manage Expressions permission para pamahalaan ang stickers.",
        "stickerBotPermission": "Kailangan ko ng Manage Expressions permission para pamahalaan ang stickers.",
        "stickerRemoveUsage": "Gamitin: sticker remove <name-or-id>.",
        "stickerNotFound": "Hindi ko mahanap ang sticker na iyon sa server na ito.",
        "stickerRemoved": "Matagumpay na naalis ang **{name}**.",
        "stickerAdded": "Matagumpay na naidagdag ang **{name}** sa server na ito.",
        "stickerGifNote": "Ginawang static sticker ang GIF gamit ang unang frame nito.",
        "stickerHelp": "Gamitin ang sticker add <name> <https-image-url>, mag-attach ng larawan, o mag-reply sa larawang may sticker add <name>.\nAlisin gamit ang sticker remove <name-or-id>."
    },
    "es": {
        "languagePermission": "Necesitas el permiso Manage Server para cambiar el idioma del servidor.",
        "languageGuildOnly": "Este comando solo se puede usar en un servidor.",
        "stickerGuildOnly": "Este comando solo se puede usar dentro de un servidor.",
        "stickerUserPermission": "Necesitas Manage Expressions para administrar stickers.",
        "stickerBotPermission": "Necesito Manage Expressions para administrar stickers.",
        "stickerRemoveUsage": "Uso: sticker remove <name-or-id>.",
        "stickerNotFound": "No encontré ese sticker en este servidor.",
        "stickerRemoved": "Se eliminó **{name}** correctamente.",
        "stickerAdded": "Se agregó **{name}** a este servidor.",
        "stickerGifNote": "El GIF se convirtió en un sticker estático usando su primer fotograma.",
        "stickerHelp": "Usa sticker add <name> <https-image-url>, adjunta una imagen o responde a una imagen con sticker add <name>.\nElimina con sticker remove <name-or-id>."
    },
    "pt": {
        "languagePermission": "Você precisa da permissão Manage Server para alterar o idioma do servidor.",
        "languageGuildOnly": "Este comando só pode ser usado em um servidor.",
        "stickerGuildOnly": "Este comando só pode ser usado dentro de um servidor.",
        "stickerUserPermission": "Você precisa de Manage Expressions para gerenciar figurinhas.",
        "stickerBotPermission": "Preciso de Manage Expressions para gerenciar figurinhas.",
        "stickerRemoveUsage": "Uso: sticker remove <name-or-id>.",
        "stickerNotFound": "Não encontrei essa figurinha neste servidor.",
        "stickerRemoved": "**{name}** foi removida com sucesso.",
        "stickerAdded": "**{name}** foi adicionada a este servidor.",
        "stickerGifNote": "O GIF foi convertido em figurinha estática usando o primeiro quadro.",
        "stickerHelp": "Use sticker add <name> <https-image-url>, anexe uma imagem ou responda a uma imagem com sticker add <name>.\nRemova com sticker remove <name-or-id>."
    },
    "fr": {
        "languagePermission": "Vous devez avoir la permission Manage Server pour changer la langue du serveur.",
        "languageGuildOnly": "Cette commande ne peut être utilisée que sur un serveur.",
        "stickerGuildOnly": "Cette commande ne peut être utilisée que dans un serveur.",
        "stickerUserPermission": "Vous devez avoir Manage Expressions pour gérer les stickers.",
        "stickerBotPermission": "J’ai besoin de Manage Expressions pour gérer les stickers.",
        "stickerRemoveUsage": "Utilisation : sticker remove <name-or-id>.",
        "stickerNotFound": "Je ne trouve pas ce sticker sur ce serveur.",
        "stickerRemoved": "**{name}** a bien été supprimé.",
        "stickerAdded": "**{name}** a bien été ajouté à ce serveur.",
        "stickerGifNote": "Le GIF a été converti en sticker statique à partir de sa première image.",
        "stickerHelp": "Utilisez sticker add <name> <https-image-url>, joignez une image ou répondez à une image avec sticker add <name>.\nSupprimez avec sticker remove <name-or-id>."
    },
    "de": {
        "languagePermission": "Du benötigst Manage Server, um die Serversprache zu ändern.",
        "languageGuildOnly": "Dieser Befehl kann nur auf einem Server verwendet werden.",
        "stickerGuildOnly": "Dieser Befehl kann nur innerhalb eines Servers verwendet werden.",
        "stickerUserPermission": "Du benötigst Manage Expressions, um Sticker zu verwalten.",
        "stickerBotPermission": "Ich benötige Manage Expressions, um Sticker zu verwalten.",
        "stickerRemoveUsage": "Verwendung: sticker remove <name-or-id>.",
        "stickerNotFound": "Ich konnte diesen Sticker auf diesem Server nicht finden.",
        "stickerRemoved": "**{name}** wurde entfernt.",
        "stickerAdded": "**{name}** wurde diesem Server hinzugefügt.",
        "stickerGifNote": "Das GIF wurde anhand des ersten Frames in einen statischen Sticker umgewandelt.",
        "stickerHelp": "Nutze sticker add <name> <https-image-url>, hänge ein Bild an oder antworte mit sticker add <name> auf ein Bild.\nEntfernen mit sticker remove <name-or-id>."
    },
    "ja": {
        "languagePermission": "サーバーの言語を変更するには Manage Server 権限が必要です。",
        "languageGuildOnly": "このコマンドはサーバー内でのみ使用できます。",
        "stickerGuildOnly": "このコマンドはサーバー内でのみ使用できます。",
        "stickerUserPermission": "ステッカー管理には Manage Expressions 権限が必要です。",
        "stickerBotPermission": "ステッカー管理には私に Manage Expressions 権限が必要です。",
        "stickerRemoveUsage": "使用方法: sticker remove <name-or-id>。",
        "stickerNotFound": "このサーバーでそのステッカーが見つかりません。",
        "stickerRemoved": "**{name}** を削除しました。",
        "stickerAdded": "**{name}** をサーバーに追加しました。",
        "stickerGifNote": "GIFは最初のフレームを使った静止ステッカーに変換されました。",
        "stickerHelp": "sticker add <name> <https-image-url>、画像の添付、または画像への返信で sticker add <name> を使用してください。\n削除: sticker remove <name-or-id>。"
    },
    "ko": {
        "languagePermission": "서버 언어를 변경하려면 Manage Server 권한이 필요합니다.",
        "languageGuildOnly": "이 명령어는 서버에서만 사용할 수 있습니다.",
        "stickerGuildOnly": "이 명령어는 서버 내에서만 사용할 수 있습니다.",
        "stickerUserPermission": "스티커를 관리하려면 Manage Expressions 권한이 필요합니다.",
        "stickerBotPermission": "스티커 관리를 위해 제게 Manage Expressions 권한이 필요합니다.",
        "stickerRemoveUsage": "사용법: sticker remove <name-or-id>.",
        "stickerNotFound": "이 서버에서 해당 스티커를 찾을 수 없습니다.",
        "stickerRemoved": "**{name}** 스티커를 삭제했습니다.",
        "stickerAdded": "**{name}** 스티커를 서버에 추가했습니다.",
        "stickerGifNote": "GIF의 첫 프레임을 사용해 정적 스티커로 변환했습니다.",
        "stickerHelp": "sticker add <name> <https-image-url>을 사용하거나 이미지를 첨부하거나 이미지에 답장하며 sticker add <name>을 입력하세요.\n삭제: sticker remove <name-or-id>."
    },
    "zh": {
        "languagePermission": "更改服务器语言需要 Manage Server 权限。",
        "languageGuildOnly": "此命令只能在服务器中使用。",
        "stickerGuildOnly": "此命令只能在服务器内使用。",
        "stickerUserPermission": "管理贴纸需要 Manage Expressions 权限。",
        "stickerBotPermission": "我需要 Manage Expressions 权限才能管理贴纸。",
        "stickerRemoveUsage": "用法：sticker remove <name-or-id>。",
        "stickerNotFound": "在此服务器中找不到该贴纸。",
        "stickerRemoved": "已成功删除 **{name}**。",
        "stickerAdded": "已将 **{name}** 添加到此服务器。",
        "stickerGifNote": "GIF 已使用第一帧转换为静态贴纸。",
        "stickerHelp": "使用 sticker add <name> <https-image-url>、上传图片，或回复图片并输入 sticker add <name>。\n删除：sticker remove <name-or-id>。"
    },
    "id": {
        "languagePermission": "Kamu memerlukan izin Manage Server untuk mengubah bahasa server.",
        "languageGuildOnly": "Perintah ini hanya dapat digunakan di server.",
        "stickerGuildOnly": "Perintah ini hanya dapat digunakan di dalam server.",
        "stickerUserPermission": "Kamu memerlukan izin Manage Expressions untuk mengelola stiker.",
        "stickerBotPermission": "Aku memerlukan izin Manage Expressions untuk mengelola stiker.",
        "stickerRemoveUsage": "Penggunaan: sticker remove <name-or-id>.",
        "stickerNotFound": "Stiker itu tidak ditemukan di server ini.",
        "stickerRemoved": "**{name}** berhasil dihapus.",
        "stickerAdded": "**{name}** berhasil ditambahkan ke server ini.",
        "stickerGifNote": "GIF diubah menjadi stiker statis menggunakan frame pertamanya.",
        "stickerHelp": "Gunakan sticker add <name> <https-image-url>, lampirkan gambar, atau balas gambar dengan sticker add <name>.\nHapus dengan sticker remove <name-or-id>."
    }
};
for (const [language, strings] of Object.entries(EXTRA_STRINGS)) Object.assign(STRINGS[language], strings);

const SYSTEM_STRINGS = {
    en: {
        ownerOnly: 'This command is restricted to the bot owner.',
        developerOnly: 'This command is restricted to Kona developers.',
        testerOnly: 'This command is available to Kona testers and developers.',
        maintenance: 'Kona is currently under maintenance. Please try again later.',
        teamVerifyError: 'Kona could not verify team access right now. Please try again shortly.',
        blacklistedTitle: 'Blacklisted',
        blacklistedUser: 'You have been restricted from using this bot.',
        blacklistedGuildTitle: 'Server Blacklisted',
        blacklistedGuild: 'This server has been restricted from using this bot.',
        adminLockTitle: 'Admin Lock Active',
        adminLockBody: 'Commands are currently locked by the owner.',
        commandLockedTitle: 'Command Locked',
        commandLockedBody: 'The command **{command}** is currently locked by the owner.',
        cooldownTitle: 'Command Cooldown',
        cooldownBody: "You're doing that too quickly. Try again in **{remaining}s**.",
        ignoredUser: 'This user is on the ignored list.',
        ignoredChannel: 'This channel is on the ignored list.',
        ignoredCommand: 'This command is on the ignored list.',
        commandErrorTitle: 'Command Error'
    },
    fil: {
        ownerOnly: 'Ang command na ito ay para lamang sa may-ari ng bot.',
        developerOnly: 'Ang command na ito ay para lamang sa mga developer ng Kona.',
        testerOnly: 'Magagamit lang ang command na ito ng mga tester at developer ng Kona.',
        maintenance: 'Nasa maintenance ang Kona ngayon. Pakisubukan ulit mamaya.',
        teamVerifyError: 'Hindi ma-verify ng Kona ang team access sa ngayon. Pakisubukan ulit mamaya.',
        blacklistedTitle: 'Naka-blacklist',
        blacklistedUser: 'Hindi ka pinapayagang gamitin ang bot na ito.',
        blacklistedGuildTitle: 'Naka-blacklist na Server',
        blacklistedGuild: 'Hindi pinapayagang gamitin ng server na ito ang bot.',
        adminLockTitle: 'Aktibo ang Admin Lock',
        adminLockBody: 'Pansamantalang naka-lock ng owner ang mga command.',
        commandLockedTitle: 'Naka-lock ang Command',
        commandLockedBody: 'Naka-lock ng owner ang command na **{command}**.',
        cooldownTitle: 'Cooldown ng Command',
        cooldownBody: 'Masyado kang mabilis. Subukan ulit pagkalipas ng **{remaining}s**.',
        ignoredUser: 'Nasa ignore list ang user na ito.',
        ignoredChannel: 'Nasa ignore list ang channel na ito.',
        ignoredCommand: 'Nasa ignore list ang command na ito.',
        commandErrorTitle: 'Error sa Command'
    },
    es: {
        ownerOnly: 'Este comando está restringido al propietario del bot.',
        developerOnly: 'Este comando está restringido a los desarrolladores de Kona.',
        testerOnly: 'Este comando está disponible para los testers y desarrolladores de Kona.',
        maintenance: 'Kona está en mantenimiento. Inténtalo de nuevo más tarde.',
        teamVerifyError: 'Kona no pudo verificar el acceso al equipo. Inténtalo de nuevo pronto.',
        blacklistedTitle: 'En la lista negra',
        blacklistedUser: 'Se te ha restringido el uso de este bot.',
        blacklistedGuildTitle: 'Servidor en la lista negra',
        blacklistedGuild: 'Se ha restringido el uso de este bot en este servidor.',
        adminLockTitle: 'Bloqueo de administrador activo',
        adminLockBody: 'El propietario ha bloqueado los comandos.',
        commandLockedTitle: 'Comando bloqueado',
        commandLockedBody: 'El propietario ha bloqueado el comando **{command}**.',
        cooldownTitle: 'Tiempo de espera del comando',
        cooldownBody: 'Vas demasiado rápido. Inténtalo de nuevo en **{remaining}s**.',
        ignoredUser: 'Este usuario está en la lista de ignorados.',
        ignoredChannel: 'Este canal está en la lista de ignorados.',
        ignoredCommand: 'Este comando está en la lista de ignorados.',
        commandErrorTitle: 'Error del comando'
    },
    pt: {
        ownerOnly: 'Este comando é restrito ao proprietário do bot.',
        developerOnly: 'Este comando é restrito aos desenvolvedores do Kona.',
        testerOnly: 'Este comando está disponível para testadores e desenvolvedores do Kona.',
        maintenance: 'O Kona está em manutenção. Tente novamente mais tarde.',
        teamVerifyError: 'O Kona não conseguiu verificar o acesso à equipe. Tente novamente em breve.',
        blacklistedTitle: 'Na lista de bloqueio',
        blacklistedUser: 'Você foi impedido de usar este bot.',
        blacklistedGuildTitle: 'Servidor na lista de bloqueio',
        blacklistedGuild: 'Este servidor foi impedido de usar este bot.',
        adminLockTitle: 'Bloqueio de administrador ativo',
        adminLockBody: 'Os comandos estão bloqueados pelo proprietário.',
        commandLockedTitle: 'Comando bloqueado',
        commandLockedBody: 'O proprietário bloqueou o comando **{command}**.',
        cooldownTitle: 'Tempo de espera do comando',
        cooldownBody: 'Você está indo rápido demais. Tente novamente em **{remaining}s**.',
        ignoredUser: 'Este usuário está na lista de ignorados.',
        ignoredChannel: 'Este canal está na lista de ignorados.',
        ignoredCommand: 'Este comando está na lista de ignorados.',
        commandErrorTitle: 'Erro no comando'
    },
    fr: {
        ownerOnly: 'Cette commande est réservée au propriétaire du bot.',
        developerOnly: 'Cette commande est réservée aux développeurs de Kona.',
        testerOnly: 'Cette commande est réservée aux testeurs et développeurs de Kona.',
        maintenance: 'Kona est actuellement en maintenance. Veuillez réessayer plus tard.',
        teamVerifyError: 'Kona ne peut pas vérifier l’accès à l’équipe pour le moment. Veuillez réessayer bientôt.',
        blacklistedTitle: 'Sur liste noire',
        blacklistedUser: 'Vous ne pouvez plus utiliser ce bot.',
        blacklistedGuildTitle: 'Serveur sur liste noire',
        blacklistedGuild: 'Ce serveur ne peut plus utiliser ce bot.',
        adminLockTitle: 'Verrouillage administrateur actif',
        adminLockBody: 'Les commandes sont actuellement verrouillées par le propriétaire.',
        commandLockedTitle: 'Commande verrouillée',
        commandLockedBody: 'La commande **{command}** est verrouillée par le propriétaire.',
        cooldownTitle: 'Délai de commande',
        cooldownBody: 'Vous allez trop vite. Réessayez dans **{remaining}s**.',
        ignoredUser: 'Cet utilisateur figure dans la liste des utilisateurs ignorés.',
        ignoredChannel: 'Ce salon figure dans la liste des salons ignorés.',
        ignoredCommand: 'Cette commande figure dans la liste des commandes ignorées.',
        commandErrorTitle: 'Erreur de commande'
    },
    de: {
        ownerOnly: 'Dieser Befehl ist dem Bot-Eigentümer vorbehalten.',
        developerOnly: 'Dieser Befehl ist den Kona-Entwicklern vorbehalten.',
        testerOnly: 'Dieser Befehl ist für Kona-Tester und -Entwickler verfügbar.',
        maintenance: 'Kona befindet sich derzeit in Wartung. Bitte versuche es später erneut.',
        teamVerifyError: 'Kona konnte den Teamzugriff gerade nicht überprüfen. Bitte versuche es später erneut.',
        blacklistedTitle: 'Gesperrt',
        blacklistedUser: 'Du darfst diesen Bot nicht verwenden.',
        blacklistedGuildTitle: 'Server gesperrt',
        blacklistedGuild: 'Dieser Server darf diesen Bot nicht verwenden.',
        adminLockTitle: 'Admin-Sperre aktiv',
        adminLockBody: 'Die Befehle wurden vom Eigentümer gesperrt.',
        commandLockedTitle: 'Befehl gesperrt',
        commandLockedBody: 'Der Befehl **{command}** wurde vom Eigentümer gesperrt.',
        cooldownTitle: 'Befehlsabklingzeit',
        cooldownBody: 'Du bist zu schnell. Versuche es in **{remaining}s** erneut.',
        ignoredUser: 'Dieser Benutzer steht auf der Ignorierliste.',
        ignoredChannel: 'Dieser Kanal steht auf der Ignorierliste.',
        ignoredCommand: 'Dieser Befehl steht auf der Ignorierliste.',
        commandErrorTitle: 'Befehlsfehler'
    },
    ja: {
        ownerOnly: 'このコマンドはBotのオーナーのみ使用できます。',
        developerOnly: 'このコマンドはKonaの開発者のみ使用できます。',
        testerOnly: 'このコマンドはKonaのテスターと開発者が使用できます。',
        maintenance: 'Konaは現在メンテナンス中です。しばらくしてからもう一度お試しください。',
        teamVerifyError: '現在Konaはチームアクセスを確認できません。しばらくしてからもう一度お試しください。',
        blacklistedTitle: '利用制限中',
        blacklistedUser: 'このBotの利用が制限されています。',
        blacklistedGuildTitle: 'サーバー利用制限中',
        blacklistedGuild: 'このサーバーではこのBotの利用が制限されています。',
        adminLockTitle: '管理者ロック中',
        adminLockBody: 'オーナーによってコマンドがロックされています。',
        commandLockedTitle: 'コマンドロック中',
        commandLockedBody: 'コマンド **{command}** はオーナーによってロックされています。',
        cooldownTitle: 'コマンドのクールダウン',
        cooldownBody: '実行が速すぎます。**{remaining}秒**後にもう一度お試しください。',
        ignoredUser: 'このユーザーは無視リストに登録されています。',
        ignoredChannel: 'このチャンネルは無視リストに登録されています。',
        ignoredCommand: 'このコマンドは無視リストに登録されています。',
        commandErrorTitle: 'コマンドエラー'
    },
    ko: {
        ownerOnly: '이 명령어는 봇 소유자만 사용할 수 있습니다.',
        developerOnly: '이 명령어는 Kona 개발자만 사용할 수 있습니다.',
        testerOnly: '이 명령어는 Kona 테스터와 개발자가 사용할 수 있습니다.',
        maintenance: 'Kona가 현재 점검 중입니다. 나중에 다시 시도해 주세요.',
        teamVerifyError: '현재 Kona에서 팀 접근 권한을 확인할 수 없습니다. 잠시 후 다시 시도해 주세요.',
        blacklistedTitle: '차단됨',
        blacklistedUser: '이 봇을 사용할 수 없도록 제한되었습니다.',
        blacklistedGuildTitle: '서버 차단됨',
        blacklistedGuild: '이 서버에서는 이 봇을 사용할 수 없습니다.',
        adminLockTitle: '관리자 잠금 활성화',
        adminLockBody: '소유자가 현재 명령어를 잠갔습니다.',
        commandLockedTitle: '명령어 잠김',
        commandLockedBody: '소유자가 **{command}** 명령어를 잠갔습니다.',
        cooldownTitle: '명령어 대기 시간',
        cooldownBody: '너무 빠르게 사용하고 있습니다. **{remaining}초** 후 다시 시도해 주세요.',
        ignoredUser: '이 사용자는 무시 목록에 있습니다.',
        ignoredChannel: '이 채널은 무시 목록에 있습니다.',
        ignoredCommand: '이 명령어는 무시 목록에 있습니다.',
        commandErrorTitle: '명령어 오류'
    },
    zh: {
        ownerOnly: '此命令仅限机器人所有者使用。',
        developerOnly: '此命令仅限 Kona 开发者使用。',
        testerOnly: '此命令仅供 Kona 测试员和开发者使用。',
        maintenance: 'Kona 目前正在维护，请稍后再试。',
        teamVerifyError: 'Kona 目前无法验证团队权限，请稍后再试。',
        blacklistedTitle: '已列入黑名单',
        blacklistedUser: '你已被限制使用此机器人。',
        blacklistedGuildTitle: '服务器已列入黑名单',
        blacklistedGuild: '此服务器已被限制使用此机器人。',
        adminLockTitle: '管理员锁定已启用',
        adminLockBody: '所有命令目前已被所有者锁定。',
        commandLockedTitle: '命令已锁定',
        commandLockedBody: '命令 **{command}** 已被所有者锁定。',
        cooldownTitle: '命令冷却中',
        cooldownBody: '操作太快了，请在 **{remaining}秒**后重试。',
        ignoredUser: '此用户在忽略名单中。',
        ignoredChannel: '此频道在忽略名单中。',
        ignoredCommand: '此命令在忽略名单中。',
        commandErrorTitle: '命令错误'
    },
    id: {
        ownerOnly: 'Perintah ini hanya dapat digunakan oleh pemilik bot.',
        developerOnly: 'Perintah ini hanya dapat digunakan oleh developer Kona.',
        testerOnly: 'Perintah ini tersedia untuk penguji dan developer Kona.',
        maintenance: 'Kona sedang dalam pemeliharaan. Silakan coba lagi nanti.',
        teamVerifyError: 'Kona tidak dapat memverifikasi akses tim saat ini. Silakan coba lagi sebentar lagi.',
        blacklistedTitle: 'Masuk daftar blokir',
        blacklistedUser: 'Kamu dibatasi untuk menggunakan bot ini.',
        blacklistedGuildTitle: 'Server masuk daftar blokir',
        blacklistedGuild: 'Server ini dibatasi untuk menggunakan bot ini.',
        adminLockTitle: 'Kunci Admin Aktif',
        adminLockBody: 'Perintah sedang dikunci oleh pemilik bot.',
        commandLockedTitle: 'Perintah Dikunci',
        commandLockedBody: 'Perintah **{command}** sedang dikunci oleh pemilik bot.',
        cooldownTitle: 'Jeda Perintah',
        cooldownBody: 'Kamu terlalu cepat. Coba lagi dalam **{remaining} detik**.',
        ignoredUser: 'Pengguna ini ada di daftar abaikan.',
        ignoredChannel: 'Channel ini ada di daftar abaikan.',
        ignoredCommand: 'Perintah ini ada di daftar abaikan.',
        commandErrorTitle: 'Kesalahan Perintah'
    }
};
for (const [language, strings] of Object.entries(SYSTEM_STRINGS)) Object.assign(STRINGS[language], strings);


const languageCache = new Map();
const CACHE_TTL = 30000;

function translate(language, key, vars = {}) {
    const template = STRINGS[language]?.[key] || STRINGS.en[key] || key;
    return template.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ''));
}

async function getGuildLanguage(guildId) {
    if (!guildId) return 'en';
    const cached = languageCache.get(guildId);
    if (cached && Date.now() - cached.at < CACHE_TTL) return cached.language;
    try {
        const row = await GuildLanguage.findOne({ where: { guildId }, attributes: ['language'], raw: true });
        const language = LANGUAGES[row?.language] ? row.language : 'en';
        if (languageCache.size >= 2000) {
            const now = Date.now();
            for (const [key, entry] of languageCache) if (now - entry.at >= CACHE_TTL) languageCache.delete(key);
            if (languageCache.size >= 2000) languageCache.delete(languageCache.keys().next().value);
        }
        languageCache.set(guildId, { language, at: Date.now() });
        return language;
    } catch {
        return 'en';
    }
}

function translateText(language, text) {
    if (typeof text !== 'string' || !text) return text;
    for (const [key, template] of Object.entries(STRINGS.en)) {
        if (template === text) return translate(language, key);
        if (typeof template !== 'string' || !template.includes('{')) continue;

        const vars = {};
        let templateCursor = 0;
        let textCursor = 0;
        let matched = true;
        while (true) {
            const open = template.indexOf('{', templateCursor);
            if (open < 0) break;
            const close = template.indexOf('}', open + 1);
            if (close < 0) { matched = false; break; }
            const literal = template.slice(templateCursor, open);
            if (!text.startsWith(literal, textCursor)) { matched = false; break; }
            textCursor += literal.length;
            const name = template.slice(open + 1, close);
            const nextOpen = template.indexOf('{', close + 1);
            const nextLiteral = template.slice(close + 1, nextOpen < 0 ? template.length : nextOpen);
            const valueEnd = nextLiteral ? text.indexOf(nextLiteral, textCursor) : text.length;
            if (valueEnd < 0) { matched = false; break; }
            vars[name] = text.slice(textCursor, valueEnd);
            textCursor = valueEnd;
            templateCursor = close + 1;
        }
        const tail = template.slice(templateCursor);
        if (matched && text.startsWith(tail, textCursor) && textCursor + tail.length === text.length) {
            return translate(language, key, vars);
        }
    }
    return text;
}

const LOCALIZABLE_FIELDS = new Set([
    'content', 'title', 'description', 'label', 'placeholder',
    'text', 'footer', 'author', 'name', 'value'
]);

function localizePayload(payload, language) {
    if (typeof payload === 'string') return translateText(language, payload);
    if (Array.isArray(payload)) return payload.map(item => localizePayload(item, language));
    if (!payload || typeof payload !== 'object') return payload;

    let source = payload;
    if (typeof payload.toJSON === 'function') {
        try { source = payload.toJSON(); } catch { source = payload; }
    }
    if (Array.isArray(source)) return source.map(item => localizePayload(item, language));

    const localized = {};
    for (const [key, value] of Object.entries(source)) {
        localized[key] = LOCALIZABLE_FIELDS.has(key) && typeof value === 'string'
            ? translateText(language, value)
            : localizePayload(value, language);
    }
    return localized;
}

function wrapLocalizedResponses(target, language, methods = ['reply', 'editReply', 'followUp', 'update']) {
    if (!target || typeof target !== 'object') return () => {};
    const originals = new Map();
    for (const method of methods) {
        if (typeof target[method] !== 'function') continue;
        const original = target[method];
        originals.set(method, original);
        try {
            target[method] = function (payload, ...args) {
                return original.call(this, localizePayload(payload, language), ...args);
            };
        } catch {
            originals.delete(method);
        }
    }
    return () => {
        for (const [method, original] of originals) {
            try { target[method] = original; } catch {}
        }
    };
}
function clearGuildLanguageCache(guildId) {')
            .replace(/\\{(\\w+)\\}/g, (_, name) => {
                names.push(name);
                return '([\\s\\S]*?)';
            });
        const match = text.match(new RegExp('^' + pattern + '
    if (guildId) languageCache.delete(guildId);
    else languageCache.clear();
}

module.exports = { LANGUAGES, STRINGS, translate, translateText, localizePayload, wrapLocalizedResponses, getGuildLanguage, clearGuildLanguageCache };
));
        if (!match) continue;

        const vars = {};
        names.forEach((name, index) => { vars[name] = match[index + 1]; });
        return translate(language, key, vars);
    }
    return text;
}

const LOCALIZABLE_FIELDS = new Set([
    'content', 'title', 'description', 'label', 'placeholder',
    'text', 'footer', 'author', 'name', 'value'
]);

function localizePayload(payload, language) {
    if (typeof payload === 'string') return translateText(language, payload);
    if (Array.isArray(payload)) return payload.map(item => localizePayload(item, language));
    if (!payload || typeof payload !== 'object') return payload;

    let source = payload;
    if (typeof payload.toJSON === 'function') {
        try { source = payload.toJSON(); } catch { source = payload; }
    }

    if (Array.isArray(source)) return source.map(item => localizePayload(item, language));
    const localized = {};
    for (const [key, value] of Object.entries(source)) {
        localized[key] = LOCALIZABLE_FIELDS.has(key) && typeof value === 'string'
            ? translateText(language, value)
            : localizePayload(value, language);
    }
    return localized;
}

function wrapLocalizedResponses(target, language, methods = ['reply', 'editReply', 'followUp', 'update']) {
    if (!target || typeof target !== 'object') return () => {};
    const originals = new Map();

    for (const method of methods) {
        if (typeof target[method] !== 'function') continue;
        const original = target[method];
        originals.set(method, original);
        try {
            target[method] = function (payload, ...args) {
                return original.call(this, localizePayload(payload, language), ...args);
            };
        } catch {
            originals.delete(method);
        }
    }

    return () => {
        for (const [method, original] of originals) {
            try { target[method] = original; } catch {}
        }
    };
}

function clearGuildLanguageCache(guildId) {
    if (guildId) languageCache.delete(guildId);
    else languageCache.clear();
}

module.exports = { LANGUAGES, STRINGS, translate, getGuildLanguage, clearGuildLanguageCache };
