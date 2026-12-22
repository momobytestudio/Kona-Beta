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

const HELP_STRINGS = {
    en: {
        helpTitle: 'Kona • Help Center', helpIntro: 'Your server, your tools. Choose a category below to explore commands.',
        helpPrefix: 'Prefix:', helpBrowse: 'Browse:', helpStatsHeading: 'Kona at a glance',
        helpEntryPoints: 'command entry points', helpUniqueModules: 'unique command modules',
        helpPrefixNames: 'prefix names (aliases included)', helpModules: 'help modules.',
        helpExplore: 'Explore categories', helpBrowseCategories: 'Browse help categories',
        helpSupportServer: 'Support Server', helpInviteKona: 'Invite Kona', helpHome: 'Home',
        helpChooseModule: 'Choose a module', helpCommandGuide: 'Command Guide',
        helpCommandNotFound: 'Command Not Found', helpNotFound: 'I couldn’t find a command matching',
        helpOnlyOwner: 'Only the person who opened this help menu can use it.',
        helpFooter: 'Powered By MomoByte Studio',
        groupModeration: 'Moderation', groupModerationDesc: 'Protect your server and manage moderation tools',
        groupServer: 'Server Management', groupServerDesc: 'Configure onboarding, roles, tickets and server automation',
        groupInformation: 'Information', groupInformationDesc: 'Explore bot, member, profile and server information',
        groupFun: 'Fun & Social', groupFunDesc: 'Games, social tools and entertainment',
        groupUtility: 'Utility', groupUtilityDesc: 'Useful tools, exports and everyday server utilities',
        groupJ2C: 'Join-to-Create', groupJ2CDesc: 'Create and manage temporary voice channels'
    },
    fil: {
        helpTitle: 'Kona • Help Center', helpIntro: 'Ang server mo, ang mga tool mo. Pumili ng kategorya para makita ang mga command.',
        helpPrefix: 'Prefix:', helpBrowse: 'Mag-browse:', helpStatsHeading: 'Kona sa isang tingin',
        helpEntryPoints: 'command entry point', helpUniqueModules: 'natatanging command module',
        helpPrefixNames: 'pangalan ng prefix (kasama ang aliases)', helpModules: 'help module.',
        helpExplore: 'Tuklasin ang mga kategorya', helpBrowseCategories: 'Mag-browse ng mga kategorya ng tulong',
        helpSupportServer: 'Support Server', helpInviteKona: 'Imbitahan si Kona', helpHome: 'Home',
        helpChooseModule: 'Pumili ng module', helpCommandGuide: 'Gabay sa Command',
        helpCommandNotFound: 'Hindi Nahanap ang Command', helpNotFound: 'Walang nahanap na command na tumutugma sa',
        helpOnlyOwner: 'Ang taong nagbukas lang ng help menu na ito ang maaaring gumamit nito.',
        helpFooter: 'Pinapagana ng MomoByte Studio',
        groupModeration: 'Moderation', groupModerationDesc: 'Protektahan ang server at pamahalaan ang moderation tools',
        groupServer: 'Pamamahala ng Server', groupServerDesc: 'I-configure ang onboarding, roles, tickets at server automation',
        groupInformation: 'Impormasyon', groupInformationDesc: 'Tingnan ang impormasyon tungkol sa bot, miyembro, profile at server',
        groupFun: 'Kasiyahan at Social', groupFunDesc: 'Mga laro, social tool at libangan',
        groupUtility: 'Utility', groupUtilityDesc: 'Mga kapaki-pakinabang na tool, export at pang-araw-araw na utility',
        groupJ2C: 'Join-to-Create', groupJ2CDesc: 'Gumawa at mamahala ng pansamantalang voice channel'
    },
    es: {
        helpTitle: 'Kona • Centro de ayuda', helpIntro: 'Tu servidor, tus herramientas. Elige una categoría para explorar los comandos.',
        helpPrefix: 'Prefijo:', helpBrowse: 'Explorar:', helpStatsHeading: 'Kona de un vistazo',
        helpEntryPoints: 'puntos de acceso a comandos', helpUniqueModules: 'módulos de comandos únicos',
        helpPrefixNames: 'nombres de prefijo (incluidos los alias)', helpModules: 'módulos de ayuda.',
        helpExplore: 'Explorar categorías', helpBrowseCategories: 'Explorar categorías de ayuda',
        helpSupportServer: 'Servidor de soporte', helpInviteKona: 'Invitar a Kona', helpHome: 'Inicio',
        helpChooseModule: 'Elige un módulo', helpCommandGuide: 'Guía de comandos',
        helpCommandNotFound: 'Comando no encontrado', helpNotFound: 'No se encontró ningún comando que coincida con',
        helpOnlyOwner: 'Solo la persona que abrió este menú de ayuda puede usarlo.',
        helpFooter: 'Desarrollado por MomoByte Studio',
        groupModeration: 'Moderación', groupModerationDesc: 'Protege tu servidor y administra las herramientas de moderación',
        groupServer: 'Administración del servidor', groupServerDesc: 'Configura la bienvenida, los roles, los tickets y la automatización',
        groupInformation: 'Información', groupInformationDesc: 'Consulta información del bot, miembros, perfiles y servidor',
        groupFun: 'Diversión y social', groupFunDesc: 'Juegos, herramientas sociales y entretenimiento',
        groupUtility: 'Utilidades', groupUtilityDesc: 'Herramientas útiles, exportaciones y utilidades diarias',
        groupJ2C: 'Crear al unirse', groupJ2CDesc: 'Crea y administra canales de voz temporales'
    },
    pt: {
        helpTitle: 'Kona • Central de Ajuda', helpIntro: 'Seu servidor, suas ferramentas. Escolha uma categoria para explorar os comandos.',
        helpPrefix: 'Prefixo:', helpBrowse: 'Navegar:', helpStatsHeading: 'Kona em resumo',
        helpEntryPoints: 'pontos de entrada de comandos', helpUniqueModules: 'módulos de comando únicos',
        helpPrefixNames: 'nomes de prefixo (incluindo aliases)', helpModules: 'módulos de ajuda.',
        helpExplore: 'Explorar categorias', helpBrowseCategories: 'Navegar pelas categorias de ajuda',
        helpSupportServer: 'Servidor de suporte', helpInviteKona: 'Convidar Kona', helpHome: 'Início',
        helpChooseModule: 'Escolha um módulo', helpCommandGuide: 'Guia de comandos',
        helpCommandNotFound: 'Comando não encontrado', helpNotFound: 'Não foi possível encontrar um comando correspondente a',
        helpOnlyOwner: 'Somente a pessoa que abriu este menu de ajuda pode usá-lo.',
        helpFooter: 'Desenvolvido por MomoByte Studio',
        groupModeration: 'Moderação', groupModerationDesc: 'Proteja seu servidor e gerencie ferramentas de moderação',
        groupServer: 'Gerenciamento do servidor', groupServerDesc: 'Configure boas-vindas, cargos, tickets e automação do servidor',
        groupInformation: 'Informações', groupInformationDesc: 'Explore informações do bot, membros, perfis e servidor',
        groupFun: 'Diversão e social', groupFunDesc: 'Jogos, ferramentas sociais e entretenimento',
        groupUtility: 'Utilitários', groupUtilityDesc: 'Ferramentas úteis, exportações e utilitários do dia a dia',
        groupJ2C: 'Criar ao entrar', groupJ2CDesc: 'Crie e gerencie canais de voz temporários'
    },
    fr: {
        helpTitle: 'Kona • Centre d’aide', helpIntro: 'Votre serveur, vos outils. Choisissez une catégorie pour découvrir les commandes.',
        helpPrefix: 'Préfixe :', helpBrowse: 'Parcourir :', helpStatsHeading: 'Kona en bref',
        helpEntryPoints: 'points d’entrée de commande', helpUniqueModules: 'modules de commande uniques',
        helpPrefixNames: 'noms de préfixe (alias inclus)', helpModules: 'modules d’aide.',
        helpExplore: 'Explorer les catégories', helpBrowseCategories: 'Parcourir les catégories d’aide',
        helpSupportServer: 'Serveur d’assistance', helpInviteKona: 'Inviter Kona', helpHome: 'Accueil',
        helpChooseModule: 'Choisir un module', helpCommandGuide: 'Guide des commandes',
        helpCommandNotFound: 'Commande introuvable', helpNotFound: 'Aucune commande correspondante n’a été trouvée pour',
        helpOnlyOwner: 'Seule la personne ayant ouvert ce menu d’aide peut l’utiliser.',
        helpFooter: 'Propulsé par MomoByte Studio',
        groupModeration: 'Modération', groupModerationDesc: 'Protégez votre serveur et gérez les outils de modération',
        groupServer: 'Gestion du serveur', groupServerDesc: 'Configurez l’accueil, les rôles, les tickets et l’automatisation',
        groupInformation: 'Informations', groupInformationDesc: 'Consultez les informations du bot, des membres, des profils et du serveur',
        groupFun: 'Divertissement et social', groupFunDesc: 'Jeux, outils sociaux et divertissement',
        groupUtility: 'Utilitaires', groupUtilityDesc: 'Outils utiles, exports et utilitaires du quotidien',
        groupJ2C: 'Créer en rejoignant', groupJ2CDesc: 'Créez et gérez des salons vocaux temporaires'
    },
    de: {
        helpTitle: 'Kona • Hilfe-Center', helpIntro: 'Dein Server, deine Werkzeuge. Wähle eine Kategorie, um Befehle zu entdecken.',
        helpPrefix: 'Präfix:', helpBrowse: 'Durchsuchen:', helpStatsHeading: 'Kona auf einen Blick',
        helpEntryPoints: 'Befehlseinstiegspunkte', helpUniqueModules: 'einzigartige Befehlsmodule',
        helpPrefixNames: 'Präfixnamen (einschließlich Aliase)', helpModules: 'Hilfemodule.',
        helpExplore: 'Kategorien entdecken', helpBrowseCategories: 'Hilfekategorien durchsuchen',
        helpSupportServer: 'Support-Server', helpInviteKona: 'Kona einladen', helpHome: 'Startseite',
        helpChooseModule: 'Modul auswählen', helpCommandGuide: 'Befehlsübersicht',
        helpCommandNotFound: 'Befehl nicht gefunden', helpNotFound: 'Es wurde kein passender Befehl gefunden für',
        helpOnlyOwner: 'Nur die Person, die dieses Hilfemenü geöffnet hat, kann es verwenden.',
        helpFooter: 'Unterstützt von MomoByte Studio',
        groupModeration: 'Moderation', groupModerationDesc: 'Schütze deinen Server und verwalte Moderationswerkzeuge',
        groupServer: 'Serververwaltung', groupServerDesc: 'Konfiguriere Begrüßung, Rollen, Tickets und Serverautomatisierung',
        groupInformation: 'Informationen', groupInformationDesc: 'Informationen zu Bot, Mitgliedern, Profilen und Server anzeigen',
        groupFun: 'Spaß und Soziales', groupFunDesc: 'Spiele, soziale Werkzeuge und Unterhaltung',
        groupUtility: 'Dienstprogramme', groupUtilityDesc: 'Nützliche Werkzeuge, Exporte und alltägliche Hilfsmittel',
        groupJ2C: 'Beitreten zum Erstellen', groupJ2CDesc: 'Erstelle und verwalte temporäre Sprachkanäle'
    },
    ja: {
        helpTitle: 'Kona • ヘルプセンター', helpIntro: 'サーバーに便利なツールを。カテゴリを選んでコマンドを確認しましょう。',
        helpPrefix: 'プレフィックス：', helpBrowse: '閲覧：', helpStatsHeading: 'Kona の概要',
        helpEntryPoints: 'コマンドの呼び出し方法', helpUniqueModules: '固有のコマンドモジュール',
        helpPrefixNames: 'プレフィックス名（エイリアスを含む）', helpModules: 'ヘルプモジュール。',
        helpExplore: 'カテゴリを探す', helpBrowseCategories: 'ヘルプカテゴリを閲覧',
        helpSupportServer: 'サポートサーバー', helpInviteKona: 'Kona を招待', helpHome: 'ホーム',
        helpChooseModule: 'モジュールを選択', helpCommandGuide: 'コマンドガイド',
        helpCommandNotFound: 'コマンドが見つかりません', helpNotFound: '次の条件に一致するコマンドが見つかりませんでした：',
        helpOnlyOwner: 'このヘルプメニューを開いた本人のみ使用できます。',
        helpFooter: 'Powered By MomoByte Studio',
        groupModeration: 'モデレーション', groupModerationDesc: 'サーバーを保護し、モデレーションツールを管理します',
        groupServer: 'サーバー管理', groupServerDesc: 'オンボーディング、ロール、チケット、自動化を設定します',
        groupInformation: '情報', groupInformationDesc: 'Bot、メンバー、プロフィール、サーバーの情報を確認します',
        groupFun: '楽しみ・ソーシャル', groupFunDesc: 'ゲーム、ソーシャルツール、エンターテインメント',
        groupUtility: 'ユーティリティ', groupUtilityDesc: '便利なツール、エクスポート、日常的な機能',
        groupJ2C: '参加して作成', groupJ2CDesc: '一時的なボイスチャンネルを作成・管理します'
    },
    ko: {
        helpTitle: 'Kona • 도움말 센터', helpIntro: '서버를 위한 다양한 도구를 확인하세요. 카테고리를 선택해 명령어를 둘러보세요.',
        helpPrefix: '접두사:', helpBrowse: '둘러보기:', helpStatsHeading: 'Kona 한눈에 보기',
        helpEntryPoints: '명령어 진입점', helpUniqueModules: '고유 명령어 모듈',
        helpPrefixNames: '접두사 이름 (별칭 포함)', helpModules: '도움말 모듈.',
        helpExplore: '카테고리 탐색', helpBrowseCategories: '도움말 카테고리 둘러보기',
        helpSupportServer: '지원 서버', helpInviteKona: 'Kona 초대', helpHome: '홈',
        helpChooseModule: '모듈 선택', helpCommandGuide: '명령어 안내',
        helpCommandNotFound: '명령어를 찾을 수 없음', helpNotFound: '다음과 일치하는 명령어를 찾을 수 없습니다:',
        helpOnlyOwner: '이 도움말 메뉴를 연 사용자만 사용할 수 있습니다.',
        helpFooter: 'MomoByte Studio 제공',
        groupModeration: '관리', groupModerationDesc: '서버를 보호하고 관리 도구를 설정합니다',
        groupServer: '서버 관리', groupServerDesc: '온보딩, 역할, 티켓 및 서버 자동화를 설정합니다',
        groupInformation: '정보', groupInformationDesc: '봇, 멤버, 프로필 및 서버 정보를 확인합니다',
        groupFun: '재미 및 소셜', groupFunDesc: '게임, 소셜 도구 및 엔터테인먼트',
        groupUtility: '유틸리티', groupUtilityDesc: '유용한 도구, 내보내기 및 일상 기능',
        groupJ2C: '참여하여 생성', groupJ2CDesc: '임시 음성 채널을 만들고 관리합니다'
    },
    zh: {
        helpTitle: 'Kona • 帮助中心', helpIntro: '你的服务器，你的工具。选择一个类别来浏览命令。',
        helpPrefix: '前缀：', helpBrowse: '浏览：', helpStatsHeading: 'Kona 概览',
        helpEntryPoints: '命令入口', helpUniqueModules: '个独立命令模块',
        helpPrefixNames: '个前缀名称（包含别名）', helpModules: '个帮助模块。',
        helpExplore: '探索类别', helpBrowseCategories: '浏览帮助类别',
        helpSupportServer: '支持服务器', helpInviteKona: '邀请 Kona', helpHome: '主页',
        helpChooseModule: '选择模块', helpCommandGuide: '命令指南',
        helpCommandNotFound: '未找到命令', helpNotFound: '找不到与以下内容匹配的命令：',
        helpOnlyOwner: '只有打开此帮助菜单的人才能使用它。',
        helpFooter: '由 MomoByte Studio 提供',
        groupModeration: '管理', groupModerationDesc: '保护服务器并管理审核工具',
        groupServer: '服务器管理', groupServerDesc: '配置入门流程、身份组、工单和服务器自动化',
        groupInformation: '信息', groupInformationDesc: '查看机器人、成员、个人资料和服务器信息',
        groupFun: '娱乐与社交', groupFunDesc: '游戏、社交工具和娱乐内容',
        groupUtility: '实用工具', groupUtilityDesc: '实用工具、导出功能和日常服务器工具',
        groupJ2C: '加入后创建', groupJ2CDesc: '创建和管理临时语音频道'
    },
    id: {
        helpTitle: 'Kona • Pusat Bantuan', helpIntro: 'Server kamu, alat kamu. Pilih kategori untuk menjelajahi perintah.',
        helpPrefix: 'Awalan:', helpBrowse: 'Jelajahi:', helpStatsHeading: 'Kona sekilas',
        helpEntryPoints: 'titik masuk perintah', helpUniqueModules: 'modul perintah unik',
        helpPrefixNames: 'nama awalan (termasuk alias)', helpModules: 'modul bantuan.',
        helpExplore: 'Jelajahi kategori', helpBrowseCategories: 'Jelajahi kategori bantuan',
        helpSupportServer: 'Server Dukungan', helpInviteKona: 'Undang Kona', helpHome: 'Beranda',
        helpChooseModule: 'Pilih modul', helpCommandGuide: 'Panduan Perintah',
        helpCommandNotFound: 'Perintah Tidak Ditemukan', helpNotFound: 'Tidak menemukan perintah yang cocok dengan',
        helpOnlyOwner: 'Hanya orang yang membuka menu bantuan ini yang dapat menggunakannya.',
        helpFooter: 'Didukung oleh MomoByte Studio',
        groupModeration: 'Moderasi', groupModerationDesc: 'Lindungi server dan kelola alat moderasi',
        groupServer: 'Manajemen Server', groupServerDesc: 'Atur onboarding, role, tiket, dan otomatisasi server',
        groupInformation: 'Informasi', groupInformationDesc: 'Jelajahi informasi bot, anggota, profil, dan server',
        groupFun: 'Hiburan & Sosial', groupFunDesc: 'Game, alat sosial, dan hiburan',
        groupUtility: 'Utilitas', groupUtilityDesc: 'Alat berguna, ekspor, dan utilitas sehari-hari',
        groupJ2C: 'Gabung untuk Membuat', groupJ2CDesc: 'Buat dan kelola kanal suara sementara'
    }
};
for (const [language, strings] of Object.entries(HELP_STRINGS)) Object.assign(STRINGS[language], strings);

const MODULE_WORDS = {
    en: { General:'General', Information:'Information', Stats:'Stats', Fun:'Fun', Social:'Social', Roleplay:'Roleplay', Animals:'Animals', 'Server Files':'Server Files', Giveaway:'Giveaway', 'Guild Tag Role':'Guild Tag Role', Join2Create:'Join2Create', AutoMod:'AutoMod', Antinuke:'Antinuke', Logging:'Logging', Crypto:'Crypto', Feedback:'Feedback', Blacklist:'Blacklist', Ignore:'Ignore', Media:'Media', Todo:'Todo', Voice:'Voice', AutoReact:'AutoReact', Welcome:'Welcome', Farewell:'Farewell', Leaderboard:'Leaderboard', 'User Profile':'User Profile', 'Bot Profile':'Bot Profile', 'Profile Pictures':'Profile Pictures', Misc:'Misc', Conversion:'Conversion', Tracking:'Tracking', 'Reaction Roles':'Reaction Roles', Autopost:'Autopost', Ticket:'Ticket', Commands:'Commands' },
    fil: { General:'Pangkalahatan', Information:'Impormasyon', Stats:'Estadistika', Fun:'Kasiyahan', Social:'Sosyal', Roleplay:'Roleplay', Animals:'Mga Hayop', 'Server Files':'Mga File ng Server', Giveaway:'Pamimigay', 'Guild Tag Role':'Role ng Guild Tag', Join2Create:'Join2Create', AutoMod:'AutoMod', Antinuke:'Antinuke', Logging:'Pag-log', Crypto:'Crypto', Feedback:'Feedback', Blacklist:'Blacklist', Ignore:'Ignore', Media:'Media', Todo:'Mga Gawain', Voice:'Voice', AutoReact:'AutoReact', Welcome:'Pagbati', Farewell:'Pamamaalam', Leaderboard:'Ranggo', 'User Profile':'Profile ng User', 'Bot Profile':'Profile ng Bot', 'Profile Pictures':'Mga Larawan ng Profile', Misc:'Iba pa', Conversion:'Conversion', Tracking:'Pagsubaybay', 'Reaction Roles':'Mga Reaction Role', Autopost:'Auto-post', Ticket:'Mga Ticket', Commands:'Mga Command' },
    es: { General:'General', Information:'Información', Stats:'Estadísticas', Fun:'Diversión', Social:'Social', Roleplay:'Roleplay', Animals:'Animales', 'Server Files':'Archivos del servidor', Giveaway:'Sorteo', 'Guild Tag Role':'Rol de etiqueta del servidor', Join2Create:'Join2Create', AutoMod:'AutoMod', Antinuke:'Antinuke', Logging:'Registros', Crypto:'Cripto', Feedback:'Comentarios', Blacklist:'Lista negra', Ignore:'Ignorar', Media:'Medios', Todo:'Tareas', Voice:'Voz', AutoReact:'Reacción automática', Welcome:'Bienvenida', Farewell:'Despedida', Leaderboard:'Clasificación', 'User Profile':'Perfil de usuario', 'Bot Profile':'Perfil del bot', 'Profile Pictures':'Fotos de perfil', Misc:'Varios', Conversion:'Conversión', Tracking:'Seguimiento', 'Reaction Roles':'Roles por reacción', Autopost:'Publicación automática', Ticket:'Tickets', Commands:'Comandos' },
    pt: { General:'Geral', Information:'Informações', Stats:'Estatísticas', Fun:'Diversão', Social:'Social', Roleplay:'Interpretação', Animals:'Animais', 'Server Files':'Arquivos do servidor', Giveaway:'Sorteio', 'Guild Tag Role':'Cargo de etiqueta do servidor', Join2Create:'Join2Create', AutoMod:'AutoMod', Antinuke:'Antinuke', Logging:'Registros', Crypto:'Cripto', Feedback:'Feedback', Blacklist:'Lista de bloqueio', Ignore:'Ignorar', Media:'Mídia', Todo:'Tarefas', Voice:'Voz', AutoReact:'Reação automática', Welcome:'Boas-vindas', Farewell:'Despedida', Leaderboard:'Classificação', 'User Profile':'Perfil do usuário', 'Bot Profile':'Perfil do bot', 'Profile Pictures':'Fotos de perfil', Misc:'Diversos', Conversion:'Conversão', Tracking:'Rastreamento', 'Reaction Roles':'Cargos por reação', Autopost:'Postagem automática', Ticket:'Tickets', Commands:'Comandos' },
    fr: { General:'Général', Information:'Informations', Stats:'Statistiques', Fun:'Divertissement', Social:'Social', Roleplay:'Jeu de rôle', Animals:'Animaux', 'Server Files':'Fichiers du serveur', Giveaway:'Concours', 'Guild Tag Role':'Rôle de tag du serveur', Join2Create:'Join2Create', AutoMod:'AutoMod', Antinuke:'Antinuke', Logging:'Journalisation', Crypto:'Crypto', Feedback:'Commentaires', Blacklist:'Liste noire', Ignore:'Ignorer', Media:'Médias', Todo:'Tâches', Voice:'Vocal', AutoReact:'Réaction automatique', Welcome:'Bienvenue', Farewell:'Départ', Leaderboard:'Classement', 'User Profile':'Profil utilisateur', 'Bot Profile':'Profil du bot', 'Profile Pictures':'Photos de profil', Misc:'Divers', Conversion:'Conversion', Tracking:'Suivi', 'Reaction Roles':'Rôles par réaction', Autopost:'Publication automatique', Ticket:'Tickets', Commands:'Commandes' },
    de: { General:'Allgemein', Information:'Informationen', Stats:'Statistiken', Fun:'Spaß', Social:'Soziales', Roleplay:'Rollenspiel', Animals:'Tiere', 'Server Files':'Serverdateien', Giveaway:'Verlosung', 'Guild Tag Role':'Guild-Tag-Rolle', Join2Create:'Join2Create', AutoMod:'AutoMod', Antinuke:'Antinuke', Logging:'Protokollierung', Crypto:'Krypto', Feedback:'Feedback', Blacklist:'Sperrliste', Ignore:'Ignorieren', Media:'Medien', Todo:'Aufgaben', Voice:'Sprache', AutoReact:'Auto-Reaktion', Welcome:'Willkommen', Farewell:'Abschied', Leaderboard:'Bestenliste', 'User Profile':'Benutzerprofil', 'Bot Profile':'Bot-Profil', 'Profile Pictures':'Profilbilder', Misc:'Sonstiges', Conversion:'Umrechnung', Tracking:'Nachverfolgung', 'Reaction Roles':'Reaktionsrollen', Autopost:'Automatischer Beitrag', Ticket:'Tickets', Commands:'Befehle' },
    ja: { General:'一般', Information:'情報', Stats:'統計', Fun:'エンタメ', Social:'ソーシャル', Roleplay:'ロールプレイ', Animals:'動物', 'Server Files':'サーバーファイル', Giveaway:'プレゼント企画', 'Guild Tag Role':'ギルドタグロール', Join2Create:'Join2Create', AutoMod:'AutoMod', Antinuke:'Antinuke', Logging:'ログ', Crypto:'暗号資産', Feedback:'フィードバック', Blacklist:'ブラックリスト', Ignore:'無視設定', Media:'メディア', Todo:'タスク', Voice:'ボイス', AutoReact:'自動リアクション', Welcome:'ウェルカム', Farewell:'お別れ', Leaderboard:'ランキング', 'User Profile':'ユーザープロフィール', 'Bot Profile':'Botプロフィール', 'Profile Pictures':'プロフィール画像', Misc:'その他', Conversion:'変換', Tracking:'トラッキング', 'Reaction Roles':'リアクションロール', Autopost:'自動投稿', Ticket:'チケット', Commands:'コマンド' },
    ko: { General:'일반', Information:'정보', Stats:'통계', Fun:'재미', Social:'소셜', Roleplay:'역할극', Animals:'동물', 'Server Files':'서버 파일', Giveaway:'경품 이벤트', 'Guild Tag Role':'길드 태그 역할', Join2Create:'Join2Create', AutoMod:'AutoMod', Antinuke:'Antinuke', Logging:'로그', Crypto:'암호화폐', Feedback:'피드백', Blacklist:'차단 목록', Ignore:'무시', Media:'미디어', Todo:'할 일', Voice:'음성', AutoReact:'자동 반응', Welcome:'환영', Farewell:'작별', Leaderboard:'순위표', 'User Profile':'사용자 프로필', 'Bot Profile':'봇 프로필', 'Profile Pictures':'프로필 사진', Misc:'기타', Conversion:'변환', Tracking:'추적', 'Reaction Roles':'반응 역할', Autopost:'자동 게시', Ticket:'티켓', Commands:'명령어' },
    zh: { General:'常规', Information:'信息', Stats:'统计', Fun:'娱乐', Social:'社交', Roleplay:'角色扮演', Animals:'动物', 'Server Files':'服务器文件', Giveaway:'抽奖', 'Guild Tag Role':'服务器标签身份组', Join2Create:'加入创建', AutoMod:'自动管理', Antinuke:'防核炸', Logging:'日志', Crypto:'加密货币', Feedback:'反馈', Blacklist:'黑名单', Ignore:'忽略', Media:'媒体', Todo:'待办事项', Voice:'语音', AutoReact:'自动反应', Welcome:'欢迎', Farewell:'告别', Leaderboard:'排行榜', 'User Profile':'用户资料', 'Bot Profile':'机器人资料', 'Profile Pictures':'头像图片', Misc:'其他', Conversion:'转换', Tracking:'追踪', 'Reaction Roles':'反应身份组', Autopost:'自动发布', Ticket:'工单', Commands:'命令' },
    id: { General:'Umum', Information:'Informasi', Stats:'Statistik', Fun:'Hiburan', Social:'Sosial', Roleplay:'Roleplay', Animals:'Hewan', 'Server Files':'File Server', Giveaway:'Hadiah', 'Guild Tag Role':'Role Tag Guild', Join2Create:'Join2Create', AutoMod:'AutoMod', Antinuke:'Antinuke', Logging:'Log', Crypto:'Kripto', Feedback:'Masukan', Blacklist:'Daftar Blokir', Ignore:'Abaikan', Media:'Media', Todo:'Tugas', Voice:'Suara', AutoReact:'Reaksi Otomatis', Welcome:'Selamat Datang', Farewell:'Perpisahan', Leaderboard:'Papan Peringkat', 'User Profile':'Profil Pengguna', 'Bot Profile':'Profil Bot', 'Profile Pictures':'Foto Profil', Misc:'Lain-lain', Conversion:'Konversi', Tracking:'Pelacakan', 'Reaction Roles':'Role Reaksi', Autopost:'Posting Otomatis', Ticket:'Tiket', Commands:'Perintah' }
};
for (const [language, words] of Object.entries(MODULE_WORDS)) {
    for (const [word, value] of Object.entries(words)) {
        STRINGS[language]['moduleWord_' + word] = value;
    }
}





const VANITY_STRINGS = {
    en: { vanitySetupTitle:'Guild Tag Role Setup', vanitySelectRole:'Select the reward role', vanityHowItWorks:'How it works', vanityConfigured:'Guild Tag Role Configured', vanityRewardRole:'Reward Role:', vanityMembersTracked:'Members tracked:', vanityConfiguredAt:'Configured:', vanityNoConfigTitle:'No Configuration', vanityNoConfig:'Guild Tag roles are not set up for this server.', vanityPermission:'I need the Manage Roles permission to configure Guild Tag roles.', vanityNoRoles:'No Available Roles', vanityNothingReset:'Nothing to Reset', vanityResetIncomplete:'Reset Incomplete', vanityResetComplete:'Reset Complete', vanityResetCancel:'Guild Tag reset cancelled.', vanitySetupFailed:'Setup Failed', vanityConfigTitle:'Guild Tag Role Configuration', vanityRoleCommandsTitle:'Guild Tag Role Commands', vanityResetButton:'Remove Guild Tag Setup', cancelButton:'Cancel' },
    fil: { vanitySetupTitle:'Pag-setup ng Guild Tag Role', vanitySelectRole:'Piliin ang reward role', vanityHowItWorks:'Paano ito gumagana', vanityConfigured:'Na-configure ang Guild Tag Role', vanityRewardRole:'Reward Role:', vanityMembersTracked:'Mga sinusubaybayang miyembro:', vanityConfiguredAt:'Na-configure:', vanityNoConfigTitle:'Walang Configuration', vanityNoConfig:'Hindi naka-setup ang Guild Tag roles para sa server na ito.', vanityPermission:'Kailangan ko ng Manage Roles permission para i-configure ang Guild Tag roles.', vanityNoRoles:'Walang Available na Role', vanityNothingReset:'Walang Ire-reset', vanityResetIncomplete:'Hindi Kumpleto ang Reset', vanityResetComplete:'Kumpleto ang Reset', vanityResetCancel:'Nakansela ang Guild Tag reset.', vanitySetupFailed:'Nabigo ang Setup', vanityConfigTitle:'Configuration ng Guild Tag Role', vanityRoleCommandsTitle:'Mga Guild Tag Role Command', vanityResetButton:'Alisin ang Guild Tag Setup', cancelButton:'Kanselahin' },
    es: { vanitySetupTitle:'Configurar rol de Guild Tag', vanitySelectRole:'Selecciona el rol de recompensa', vanityHowItWorks:'Cómo funciona', vanityConfigured:'Rol de Guild Tag configurado', vanityRewardRole:'Rol de recompensa:', vanityMembersTracked:'Miembros registrados:', vanityConfiguredAt:'Configurado:', vanityNoConfigTitle:'Sin configuración', vanityNoConfig:'Los roles de Guild Tag no están configurados para este servidor.', vanityPermission:'Necesito el permiso Manage Roles para configurar los roles de Guild Tag.', vanityNoRoles:'No hay roles disponibles', vanityNothingReset:'Nada que restablecer', vanityResetIncomplete:'Restablecimiento incompleto', vanityResetComplete:'Restablecimiento completo', vanityResetCancel:'Se canceló el restablecimiento de Guild Tag.', vanitySetupFailed:'Error de configuración', vanityConfigTitle:'Configuración del rol Guild Tag', vanityRoleCommandsTitle:'Comandos de roles Guild Tag', vanityResetButton:'Quitar configuración Guild Tag', cancelButton:'Cancelar' },
    pt: { vanitySetupTitle:'Configurar cargo Guild Tag', vanitySelectRole:'Selecione o cargo de recompensa', vanityHowItWorks:'Como funciona', vanityConfigured:'Cargo Guild Tag configurado', vanityRewardRole:'Cargo de recompensa:', vanityMembersTracked:'Membros rastreados:', vanityConfiguredAt:'Configurado:', vanityNoConfigTitle:'Sem configuração', vanityNoConfig:'Os cargos Guild Tag não estão configurados para este servidor.', vanityPermission:'Preciso da permissão Manage Roles para configurar os cargos Guild Tag.', vanityNoRoles:'Nenhum cargo disponível', vanityNothingReset:'Nada para redefinir', vanityResetIncomplete:'Redefinição incompleta', vanityResetComplete:'Redefinição concluída', vanityResetCancel:'A redefinição Guild Tag foi cancelada.', vanitySetupFailed:'Falha na configuração', vanityConfigTitle:'Configuração do cargo Guild Tag', vanityRoleCommandsTitle:'Comandos de cargo Guild Tag', vanityResetButton:'Remover configuração Guild Tag', cancelButton:'Cancelar' },
    fr: { vanitySetupTitle:'Configurer le rôle Guild Tag', vanitySelectRole:'Sélectionnez le rôle de récompense', vanityHowItWorks:'Fonctionnement', vanityConfigured:'Rôle Guild Tag configuré', vanityRewardRole:'Rôle de récompense :', vanityMembersTracked:'Membres suivis :', vanityConfiguredAt:'Configuré :', vanityNoConfigTitle:'Aucune configuration', vanityNoConfig:'Les rôles Guild Tag ne sont pas configurés pour ce serveur.', vanityPermission:'J’ai besoin de la permission Manage Roles pour configurer les rôles Guild Tag.', vanityNoRoles:'Aucun rôle disponible', vanityNothingReset:'Rien à réinitialiser', vanityResetIncomplete:'Réinitialisation incomplète', vanityResetComplete:'Réinitialisation terminée', vanityResetCancel:'La réinitialisation Guild Tag a été annulée.', vanitySetupFailed:'Échec de la configuration', vanityConfigTitle:'Configuration du rôle Guild Tag', vanityRoleCommandsTitle:'Commandes de rôle Guild Tag', vanityResetButton:'Supprimer la configuration Guild Tag', cancelButton:'Annuler' },
    de: { vanitySetupTitle:'Guild-Tag-Rolle einrichten', vanitySelectRole:'Belohnungsrolle auswählen', vanityHowItWorks:'So funktioniert es', vanityConfigured:'Guild-Tag-Rolle eingerichtet', vanityRewardRole:'Belohnungsrolle:', vanityMembersTracked:'Erfasste Mitglieder:', vanityConfiguredAt:'Eingerichtet:', vanityNoConfigTitle:'Keine Konfiguration', vanityNoConfig:'Guild-Tag-Rollen sind für diesen Server nicht eingerichtet.', vanityPermission:'Ich benötige Manage Roles, um Guild-Tag-Rollen einzurichten.', vanityNoRoles:'Keine verfügbaren Rollen', vanityNothingReset:'Nichts zurückzusetzen', vanityResetIncomplete:'Zurücksetzen unvollständig', vanityResetComplete:'Zurücksetzen abgeschlossen', vanityResetCancel:'Guild-Tag-Zurücksetzen abgebrochen.', vanitySetupFailed:'Einrichtung fehlgeschlagen', vanityConfigTitle:'Guild-Tag-Rollenkonfiguration', vanityRoleCommandsTitle:'Guild-Tag-Rollenbefehle', vanityResetButton:'Guild-Tag-Einrichtung entfernen', cancelButton:'Abbrechen' },
    ja: { vanitySetupTitle:'Guild Tag ロール設定', vanitySelectRole:'報酬ロールを選択', vanityHowItWorks:'仕組み', vanityConfigured:'Guild Tag ロールを設定しました', vanityRewardRole:'報酬ロール：', vanityMembersTracked:'追跡中のメンバー：', vanityConfiguredAt:'設定日：', vanityNoConfigTitle:'設定なし', vanityNoConfig:'このサーバーにはGuild Tagロールが設定されていません。', vanityPermission:'Guild Tagロールの設定にはManage Roles権限が必要です。', vanityNoRoles:'利用可能なロールがありません', vanityNothingReset:'リセットする項目はありません', vanityResetIncomplete:'リセット未完了', vanityResetComplete:'リセット完了', vanityResetCancel:'Guild Tagのリセットをキャンセルしました。', vanitySetupFailed:'設定に失敗しました', vanityConfigTitle:'Guild Tag ロール設定', vanityRoleCommandsTitle:'Guild Tag ロールコマンド', vanityResetButton:'Guild Tag設定を削除', cancelButton:'キャンセル' },
    ko: { vanitySetupTitle:'길드 태그 역할 설정', vanitySelectRole:'보상 역할 선택', vanityHowItWorks:'작동 방식', vanityConfigured:'길드 태그 역할 설정 완료', vanityRewardRole:'보상 역할:', vanityMembersTracked:'추적 중인 멤버:', vanityConfiguredAt:'설정 날짜:', vanityNoConfigTitle:'설정 없음', vanityNoConfig:'이 서버에는 길드 태그 역할이 설정되어 있지 않습니다.', vanityPermission:'길드 태그 역할 설정에는 Manage Roles 권한이 필요합니다.', vanityNoRoles:'사용 가능한 역할 없음', vanityNothingReset:'초기화할 항목 없음', vanityResetIncomplete:'초기화 미완료', vanityResetComplete:'초기화 완료', vanityResetCancel:'길드 태그 초기화가 취소되었습니다.', vanitySetupFailed:'설정 실패', vanityConfigTitle:'길드 태그 역할 설정', vanityRoleCommandsTitle:'길드 태그 역할 명령어', vanityResetButton:'길드 태그 설정 제거', cancelButton:'취소' },
    zh: { vanitySetupTitle:'服务器标签身份组设置', vanitySelectRole:'选择奖励身份组', vanityHowItWorks:'工作方式', vanityConfigured:'服务器标签身份组已配置', vanityRewardRole:'奖励身份组：', vanityMembersTracked:'已追踪成员：', vanityConfiguredAt:'配置时间：', vanityNoConfigTitle:'尚未配置', vanityNoConfig:'此服务器尚未配置 Guild Tag 身份组。', vanityPermission:'配置 Guild Tag 身份组需要 Manage Roles 权限。', vanityNoRoles:'没有可用身份组', vanityNothingReset:'没有需要重置的内容', vanityResetIncomplete:'重置未完成', vanityResetComplete:'重置完成', vanityResetCancel:'已取消 Guild Tag 重置。', vanitySetupFailed:'设置失败', vanityConfigTitle:'服务器标签身份组配置', vanityRoleCommandsTitle:'服务器标签身份组命令', vanityResetButton:'移除 Guild Tag 设置', cancelButton:'取消' },
    id: { vanitySetupTitle:'Pengaturan Role Guild Tag', vanitySelectRole:'Pilih role hadiah', vanityHowItWorks:'Cara kerja', vanityConfigured:'Role Guild Tag berhasil diatur', vanityRewardRole:'Role hadiah:', vanityMembersTracked:'Anggota dilacak:', vanityConfiguredAt:'Dikonfigurasi:', vanityNoConfigTitle:'Belum dikonfigurasi', vanityNoConfig:'Role Guild Tag belum diatur untuk server ini.', vanityPermission:'Aku memerlukan izin Manage Roles untuk mengatur role Guild Tag.', vanityNoRoles:'Tidak ada role yang tersedia', vanityNothingReset:'Tidak ada yang perlu direset', vanityResetIncomplete:'Reset belum selesai', vanityResetComplete:'Reset selesai', vanityResetCancel:'Reset Guild Tag dibatalkan.', vanitySetupFailed:'Pengaturan gagal', vanityConfigTitle:'Konfigurasi Role Guild Tag', vanityRoleCommandsTitle:'Perintah Role Guild Tag', vanityResetButton:'Hapus Pengaturan Guild Tag', cancelButton:'Batal' }
};
for (const [language, strings] of Object.entries(VANITY_STRINGS)) Object.assign(STRINGS[language], strings);


const COMMON_COMMAND_STRINGS = {
    en: { commonPermissionDenied:'Permission Denied', commonMissingPermissions:'Missing Permissions', commonInvalidUsage:'Invalid Usage', commonInvalidArgument:'Invalid Argument', commonNoResults:'No Results Found', commonSuccess:'Success', commonError:'Error', commonCancelled:'Cancelled', commonConfirm:'Confirm', commonBack:'Back', commonNext:'Next', commonPrevious:'Previous', commonLoading:'Loading...', commonPleaseWait:'Please wait...', commonServerOnly:'This command can only be used in a server.', commonNoData:'No data found.', commonTryAgain:'An error occurred. Please try again later.' },
    fil: { commonPermissionDenied:'Walang Pahintulot', commonMissingPermissions:'Kulang ang mga Pahintulot', commonInvalidUsage:'Maling Paggamit', commonInvalidArgument:'Maling Argument', commonNoResults:'Walang Nahanap na Resulta', commonSuccess:'Tagumpay', commonError:'Error', commonCancelled:'Kinansela', commonConfirm:'Kumpirmahin', commonBack:'Bumalik', commonNext:'Susunod', commonPrevious:'Nakaraan', commonLoading:'Naglo-load...', commonPleaseWait:'Pakihintay...', commonServerOnly:'Magagamit lang ang command na ito sa isang server.', commonNoData:'Walang nakitang data.', commonTryAgain:'May naganap na error. Pakisubukan ulit mamaya.' },
    es: { commonPermissionDenied:'Permiso denegado', commonMissingPermissions:'Faltan permisos', commonInvalidUsage:'Uso no válido', commonInvalidArgument:'Argumento no válido', commonNoResults:'No se encontraron resultados', commonSuccess:'Éxito', commonError:'Error', commonCancelled:'Cancelado', commonConfirm:'Confirmar', commonBack:'Atrás', commonNext:'Siguiente', commonPrevious:'Anterior', commonLoading:'Cargando...', commonPleaseWait:'Espera, por favor...', commonServerOnly:'Este comando solo se puede usar en un servidor.', commonNoData:'No se encontraron datos.', commonTryAgain:'Ocurrió un error. Inténtalo de nuevo más tarde.' },
    pt: { commonPermissionDenied:'Permissão negada', commonMissingPermissions:'Permissões ausentes', commonInvalidUsage:'Uso inválido', commonInvalidArgument:'Argumento inválido', commonNoResults:'Nenhum resultado encontrado', commonSuccess:'Sucesso', commonError:'Erro', commonCancelled:'Cancelado', commonConfirm:'Confirmar', commonBack:'Voltar', commonNext:'Próximo', commonPrevious:'Anterior', commonLoading:'Carregando...', commonPleaseWait:'Aguarde...', commonServerOnly:'Este comando só pode ser usado em um servidor.', commonNoData:'Nenhum dado encontrado.', commonTryAgain:'Ocorreu um erro. Tente novamente mais tarde.' },
    fr: { commonPermissionDenied:'Permission refusée', commonMissingPermissions:'Permissions manquantes', commonInvalidUsage:'Utilisation invalide', commonInvalidArgument:'Argument invalide', commonNoResults:'Aucun résultat trouvé', commonSuccess:'Succès', commonError:'Erreur', commonCancelled:'Annulé', commonConfirm:'Confirmer', commonBack:'Retour', commonNext:'Suivant', commonPrevious:'Précédent', commonLoading:'Chargement...', commonPleaseWait:'Veuillez patienter...', commonServerOnly:'Cette commande ne peut être utilisée que sur un serveur.', commonNoData:'Aucune donnée trouvée.', commonTryAgain:'Une erreur est survenue. Veuillez réessayer plus tard.' },
    de: { commonPermissionDenied:'Zugriff verweigert', commonMissingPermissions:'Fehlende Berechtigungen', commonInvalidUsage:'Ungültige Verwendung', commonInvalidArgument:'Ungültiges Argument', commonNoResults:'Keine Ergebnisse gefunden', commonSuccess:'Erfolg', commonError:'Fehler', commonCancelled:'Abgebrochen', commonConfirm:'Bestätigen', commonBack:'Zurück', commonNext:'Weiter', commonPrevious:'Zurück', commonLoading:'Wird geladen...', commonPleaseWait:'Bitte warten...', commonServerOnly:'Dieser Befehl kann nur auf einem Server verwendet werden.', commonNoData:'Keine Daten gefunden.', commonTryAgain:'Ein Fehler ist aufgetreten. Bitte versuche es später erneut.' },
    ja: { commonPermissionDenied:'権限がありません', commonMissingPermissions:'必要な権限がありません', commonInvalidUsage:'使用方法が正しくありません', commonInvalidArgument:'引数が正しくありません', commonNoResults:'結果が見つかりません', commonSuccess:'成功', commonError:'エラー', commonCancelled:'キャンセルしました', commonConfirm:'確認', commonBack:'戻る', commonNext:'次へ', commonPrevious:'前へ', commonLoading:'読み込み中...', commonPleaseWait:'お待ちください...', commonServerOnly:'このコマンドはサーバー内でのみ使用できます。', commonNoData:'データが見つかりません。', commonTryAgain:'エラーが発生しました。後でもう一度お試しください。' },
    ko: { commonPermissionDenied:'권한 거부됨', commonMissingPermissions:'필요한 권한이 없습니다', commonInvalidUsage:'잘못된 사용법', commonInvalidArgument:'잘못된 인수', commonNoResults:'결과를 찾을 수 없음', commonSuccess:'성공', commonError:'오류', commonCancelled:'취소됨', commonConfirm:'확인', commonBack:'뒤로', commonNext:'다음', commonPrevious:'이전', commonLoading:'불러오는 중...', commonPleaseWait:'잠시만 기다려 주세요...', commonServerOnly:'이 명령어는 서버에서만 사용할 수 있습니다.', commonNoData:'데이터를 찾을 수 없습니다.', commonTryAgain:'오류가 발생했습니다. 나중에 다시 시도해 주세요.' },
    zh: { commonPermissionDenied:'权限不足', commonMissingPermissions:'缺少权限', commonInvalidUsage:'用法无效', commonInvalidArgument:'参数无效', commonNoResults:'未找到结果', commonSuccess:'成功', commonError:'错误', commonCancelled:'已取消', commonConfirm:'确认', commonBack:'返回', commonNext:'下一页', commonPrevious:'上一页', commonLoading:'加载中...', commonPleaseWait:'请稍候...', commonServerOnly:'此命令只能在服务器中使用。', commonNoData:'未找到数据。', commonTryAgain:'发生错误，请稍后重试。' },
    id: { commonPermissionDenied:'Akses Ditolak', commonMissingPermissions:'Izin Tidak Lengkap', commonInvalidUsage:'Penggunaan Tidak Valid', commonInvalidArgument:'Argumen Tidak Valid', commonNoResults:'Hasil Tidak Ditemukan', commonSuccess:'Berhasil', commonError:'Kesalahan', commonCancelled:'Dibatalkan', commonConfirm:'Konfirmasi', commonBack:'Kembali', commonNext:'Berikutnya', commonPrevious:'Sebelumnya', commonLoading:'Memuat...', commonPleaseWait:'Mohon tunggu...', commonServerOnly:'Perintah ini hanya dapat digunakan di server.', commonNoData:'Data tidak ditemukan.', commonTryAgain:'Terjadi kesalahan. Silakan coba lagi nanti.' }
};
for (const [language, strings] of Object.entries(COMMON_COMMAND_STRINGS)) Object.assign(STRINGS[language], strings);


const INFO_COMMAND_STRINGS = {
    en: { infoBasic:'Basic Information', infoServer:'Server Information', infoGeneral:'General Information', infoOverview:'User Overview', infoChoose:'Choose information to view', infoSelect:'Select information category', fieldUsername:'Username', fieldDisplayName:'Display Name', fieldUserId:'User ID', fieldAccountCreated:'Account Created', fieldJoinedServer:'Joined Server', fieldNickname:'Server Nickname', fieldStatus:'Status', fieldRoleCount:'Role Count', fieldHighestRole:'Highest Role', fieldTopRole:'Top Role', fieldAllRoles:'All Roles', fieldKeyPermissions:'Key Permissions', infoCurrentStatus:'Current Status', infoActivities:'Activities', infoNoActivities:'No current activities', infoNotServerMember:'Not a Server Member', infoNotMember:'This user is not a member of this server.', infoNoRoles:'This user has no roles assigned.', infoServerRoles:'Server Roles', infoServerEmojis:'Server Emojis', infoServerBanner:'Server Banner', infoDescription:'Description', infoOwner:'Owner', infoDevelopers:'Developers', infoCoDevelopers:'Co-developers', infoTesters:'Testers', infoTeam:'Kona Team', infoNoBanner:"doesn't have a banner set.", infoBannerError:'Failed to fetch user banner.' },
    fil: { infoBasic:'Pangunahing Impormasyon', infoServer:'Impormasyon ng Server', infoGeneral:'Pangkalahatang Impormasyon', infoOverview:'Pangkalahatang Profile ng User', infoChoose:'Pumili ng impormasyong titingnan', infoSelect:'Pumili ng kategorya ng impormasyon', fieldUsername:'Username', fieldDisplayName:'Display Name', fieldUserId:'User ID', fieldAccountCreated:'Ginawa ang Account', fieldJoinedServer:'Sumali sa Server', fieldNickname:'Nickname sa Server', fieldStatus:'Status', fieldRoleCount:'Bilang ng Role', fieldHighestRole:'Pinakamataas na Role', fieldTopRole:'Nangungunang Role', fieldAllRoles:'Lahat ng Role', fieldKeyPermissions:'Mahahalagang Pahintulot', infoCurrentStatus:'Kasalukuyang Status', infoActivities:'Mga Aktibidad', infoNoActivities:'Walang kasalukuyang aktibidad', infoNotServerMember:'Hindi Miyembro ng Server', infoNotMember:'Hindi miyembro ng server na ito ang user na ito.', infoNoRoles:'Walang nakatalagang role sa user na ito.', infoServerRoles:'Mga Role ng Server', infoServerEmojis:'Mga Emoji ng Server', infoServerBanner:'Banner ng Server', infoDescription:'Paglalarawan', infoOwner:'May-ari', infoDevelopers:'Mga Developer', infoCoDevelopers:'Mga Co-developer', infoTesters:'Mga Tester', infoTeam:'Kona Team', infoNoBanner:'walang nakatakdang banner.', infoBannerError:'Hindi makuha ang banner ng user.' },
    es: { infoBasic:'Información básica', infoServer:'Información del servidor', infoGeneral:'Información general', infoOverview:'Resumen del usuario', infoChoose:'Elige qué información ver', infoSelect:'Selecciona una categoría de información', fieldUsername:'Nombre de usuario', fieldDisplayName:'Nombre visible', fieldUserId:'ID de usuario', fieldAccountCreated:'Cuenta creada', fieldJoinedServer:'Se unió al servidor', fieldNickname:'Apodo del servidor', fieldStatus:'Estado', fieldRoleCount:'Cantidad de roles', fieldHighestRole:'Rol más alto', fieldTopRole:'Rol principal', fieldAllRoles:'Todos los roles', fieldKeyPermissions:'Permisos clave', infoCurrentStatus:'Estado actual', infoActivities:'Actividades', infoNoActivities:'No hay actividades actuales', infoNotServerMember:'No es miembro del servidor', infoNotMember:'Este usuario no es miembro de este servidor.', infoNoRoles:'Este usuario no tiene roles asignados.', infoServerRoles:'Roles del servidor', infoServerEmojis:'Emojis del servidor', infoServerBanner:'Banner del servidor', infoDescription:'Descripción', infoOwner:'Propietario', infoDevelopers:'Desarrolladores', infoCoDevelopers:'Cod desarrolladores', infoTesters:'Probadores', infoTeam:'Equipo de Kona', infoNoBanner:'no tiene un banner configurado.', infoBannerError:'No se pudo obtener el banner del usuario.' },
    pt: { infoBasic:'Informações básicas', infoServer:'Informações do servidor', infoGeneral:'Informações gerais', infoOverview:'Visão geral do usuário', infoChoose:'Escolha as informações para visualizar', infoSelect:'Selecione uma categoria de informação', fieldUsername:'Nome de usuário', fieldDisplayName:'Nome de exibição', fieldUserId:'ID do usuário', fieldAccountCreated:'Conta criada', fieldJoinedServer:'Entrou no servidor', fieldNickname:'Apelido no servidor', fieldStatus:'Status', fieldRoleCount:'Quantidade de cargos', fieldHighestRole:'Cargo mais alto', fieldTopRole:'Cargo principal', fieldAllRoles:'Todos os cargos', fieldKeyPermissions:'Permissões principais', infoCurrentStatus:'Status atual', infoActivities:'Atividades', infoNoActivities:'Nenhuma atividade no momento', infoNotServerMember:'Não é membro do servidor', infoNotMember:'Este usuário não é membro deste servidor.', infoNoRoles:'Este usuário não possui cargos atribuídos.', infoServerRoles:'Cargos do servidor', infoServerEmojis:'Emojis do servidor', infoServerBanner:'Banner do servidor', infoDescription:'Descrição', infoOwner:'Proprietário', infoDevelopers:'Desenvolvedores', infoCoDevelopers:'Codesenvolvedores', infoTesters:'Testadores', infoTeam:'Equipe Kona', infoNoBanner:'não possui um banner definido.', infoBannerError:'Falha ao buscar o banner do usuário.' },
    fr: { infoBasic:'Informations de base', infoServer:'Informations du serveur', infoGeneral:'Informations générales', infoOverview:'Aperçu de l’utilisateur', infoChoose:'Choisissez les informations à afficher', infoSelect:'Sélectionnez une catégorie d’informations', fieldUsername:'Nom d’utilisateur', fieldDisplayName:'Nom affiché', fieldUserId:'ID utilisateur', fieldAccountCreated:'Compte créé', fieldJoinedServer:'A rejoint le serveur', fieldNickname:'Surnom sur le serveur', fieldStatus:'Statut', fieldRoleCount:'Nombre de rôles', fieldHighestRole:'Rôle le plus élevé', fieldTopRole:'Rôle principal', fieldAllRoles:'Tous les rôles', fieldKeyPermissions:'Permissions principales', infoCurrentStatus:'Statut actuel', infoActivities:'Activités', infoNoActivities:'Aucune activité en cours', infoNotServerMember:'Pas membre du serveur', infoNotMember:'Cet utilisateur n’est pas membre de ce serveur.', infoNoRoles:'Aucun rôle n’est attribué à cet utilisateur.', infoServerRoles:'Rôles du serveur', infoServerEmojis:'Émojis du serveur', infoServerBanner:'Bannière du serveur', infoDescription:'Description', infoOwner:'Propriétaire', infoDevelopers:'Développeurs', infoCoDevelopers:'Co-développeurs', infoTesters:'Testeurs', infoTeam:'Équipe Kona', infoNoBanner:'n’a pas de bannière définie.', infoBannerError:'Impossible de récupérer la bannière de cet utilisateur.' },
    de: { infoBasic:'Grundlegende Informationen', infoServer:'Serverinformationen', infoGeneral:'Allgemeine Informationen', infoOverview:'Benutzerübersicht', infoChoose:'Wähle die anzuzeigenden Informationen', infoSelect:'Informationskategorie auswählen', fieldUsername:'Benutzername', fieldDisplayName:'Anzeigename', fieldUserId:'Benutzer-ID', fieldAccountCreated:'Konto erstellt', fieldJoinedServer:'Server beigetreten', fieldNickname:'Server-Spitzname', fieldStatus:'Status', fieldRoleCount:'Rollenanzahl', fieldHighestRole:'Höchste Rolle', fieldTopRole:'Hauptrolle', fieldAllRoles:'Alle Rollen', fieldKeyPermissions:'Wichtige Berechtigungen', infoCurrentStatus:'Aktueller Status', infoActivities:'Aktivitäten', infoNoActivities:'Keine aktuellen Aktivitäten', infoNotServerMember:'Kein Servermitglied', infoNotMember:'Dieser Benutzer ist kein Mitglied dieses Servers.', infoNoRoles:'Diesem Benutzer sind keine Rollen zugewiesen.', infoServerRoles:'Serverrollen', infoServerEmojis:'Server-Emojis', infoServerBanner:'Serverbanner', infoDescription:'Beschreibung', infoOwner:'Eigentümer', infoDevelopers:'Entwickler', infoCoDevelopers:'Mitentwickler', infoTesters:'Tester', infoTeam:'Kona-Team', infoNoBanner:'hat kein Banner festgelegt.', infoBannerError:'Benutzerbanner konnte nicht abgerufen werden.' },
    ja: { infoBasic:'基本情報', infoServer:'サーバー情報', infoGeneral:'一般情報', infoOverview:'ユーザー概要', infoChoose:'表示する情報を選択', infoSelect:'情報カテゴリを選択', fieldUsername:'ユーザー名', fieldDisplayName:'表示名', fieldUserId:'ユーザーID', fieldAccountCreated:'アカウント作成日', fieldJoinedServer:'サーバー参加日', fieldNickname:'サーバーニックネーム', fieldStatus:'ステータス', fieldRoleCount:'ロール数', fieldHighestRole:'最上位ロール', fieldTopRole:'トップロール', fieldAllRoles:'すべてのロール', fieldKeyPermissions:'主な権限', infoCurrentStatus:'現在のステータス', infoActivities:'アクティビティ', infoNoActivities:'現在のアクティビティはありません', infoNotServerMember:'サーバーメンバーではありません', infoNotMember:'このユーザーはこのサーバーのメンバーではありません。', infoNoRoles:'このユーザーにはロールがありません。', infoServerRoles:'サーバーロール', infoServerEmojis:'サーバー絵文字', infoServerBanner:'サーバーバナー', infoDescription:'説明', infoOwner:'オーナー', infoDevelopers:'開発者', infoCoDevelopers:'共同開発者', infoTesters:'テスター', infoTeam:'Kona チーム', infoNoBanner:'バナーが設定されていません。', infoBannerError:'ユーザーのバナーを取得できませんでした。' },
    ko: { infoBasic:'기본 정보', infoServer:'서버 정보', infoGeneral:'일반 정보', infoOverview:'사용자 개요', infoChoose:'확인할 정보 선택', infoSelect:'정보 카테고리 선택', fieldUsername:'사용자 이름', fieldDisplayName:'표시 이름', fieldUserId:'사용자 ID', fieldAccountCreated:'계정 생성일', fieldJoinedServer:'서버 가입일', fieldNickname:'서버 별명', fieldStatus:'상태', fieldRoleCount:'역할 수', fieldHighestRole:'최고 역할', fieldTopRole:'대표 역할', fieldAllRoles:'모든 역할', fieldKeyPermissions:'주요 권한', infoCurrentStatus:'현재 상태', infoActivities:'활동', infoNoActivities:'현재 활동이 없습니다', infoNotServerMember:'서버 멤버가 아님', infoNotMember:'이 사용자는 이 서버의 멤버가 아닙니다.', infoNoRoles:'이 사용자에게 지정된 역할이 없습니다.', infoServerRoles:'서버 역할', infoServerEmojis:'서버 이모지', infoServerBanner:'서버 배너', infoDescription:'설명', infoOwner:'소유자', infoDevelopers:'개발자', infoCoDevelopers:'공동 개발자', infoTesters:'테스터', infoTeam:'Kona 팀', infoNoBanner:'설정된 배너가 없습니다.', infoBannerError:'사용자 배너를 가져오지 못했습니다.' },
    zh: { infoBasic:'基本信息', infoServer:'服务器信息', infoGeneral:'常规信息', infoOverview:'用户概览', infoChoose:'选择要查看的信息', infoSelect:'选择信息类别', fieldUsername:'用户名', fieldDisplayName:'显示名称', fieldUserId:'用户 ID', fieldAccountCreated:'账号创建时间', fieldJoinedServer:'加入服务器时间', fieldNickname:'服务器昵称', fieldStatus:'状态', fieldRoleCount:'身份组数量', fieldHighestRole:'最高身份组', fieldTopRole:'主要身份组', fieldAllRoles:'所有身份组', fieldKeyPermissions:'主要权限', infoCurrentStatus:'当前状态', infoActivities:'活动', infoNoActivities:'当前没有活动', infoNotServerMember:'不是服务器成员', infoNotMember:'此用户不是此服务器的成员。', infoNoRoles:'此用户没有分配任何身份组。', infoServerRoles:'服务器身份组', infoServerEmojis:'服务器表情', infoServerBanner:'服务器横幅', infoDescription:'描述', infoOwner:'所有者', infoDevelopers:'开发者', infoCoDevelopers:'共同开发者', infoTesters:'测试人员', infoTeam:'Kona 团队', infoNoBanner:'尚未设置横幅。', infoBannerError:'无法获取用户横幅。' },
    id: { infoBasic:'Informasi Dasar', infoServer:'Informasi Server', infoGeneral:'Informasi Umum', infoOverview:'Ringkasan Pengguna', infoChoose:'Pilih informasi yang ingin dilihat', infoSelect:'Pilih kategori informasi', fieldUsername:'Nama Pengguna', fieldDisplayName:'Nama Tampilan', fieldUserId:'ID Pengguna', fieldAccountCreated:'Akun Dibuat', fieldJoinedServer:'Bergabung ke Server', fieldNickname:'Nama Panggilan Server', fieldStatus:'Status', fieldRoleCount:'Jumlah Role', fieldHighestRole:'Role Tertinggi', fieldTopRole:'Role Utama', fieldAllRoles:'Semua Role', fieldKeyPermissions:'Izin Utama', infoCurrentStatus:'Status Saat Ini', infoActivities:'Aktivitas', infoNoActivities:'Tidak ada aktivitas saat ini', infoNotServerMember:'Bukan Anggota Server', infoNotMember:'Pengguna ini bukan anggota server ini.', infoNoRoles:'Pengguna ini tidak memiliki role yang ditetapkan.', infoServerRoles:'Role Server', infoServerEmojis:'Emoji Server', infoServerBanner:'Banner Server', infoDescription:'Deskripsi', infoOwner:'Pemilik', infoDevelopers:'Developer', infoCoDevelopers:'Co-developer', infoTesters:'Penguji', infoTeam:'Tim Kona', infoNoBanner:'tidak memiliki banner.', infoBannerError:'Gagal mengambil banner pengguna.' }
};
for (const [language, strings] of Object.entries(INFO_COMMAND_STRINGS)) Object.assign(STRINGS[language], strings);


const METRIC_COMMAND_STRINGS = {
    en: { pingPinging:'Pinging...', metricLatency:'Latency', metricDatabasePerformance:'Database Performance', metricRead:'Read', metricWrite:'Write', metricDelete:'Delete', botOverview:'Bot Overview', systemInfo:'System Info', metricServers:'Servers', metricUsers:'Users', metricClusters:'Clusters', metricRamUsage:'Ram Usage', metricCpuUsage:'CPU Usage', metricDisk:'Disk', metricSystem:'System', metricCpu:'CPU', metricCores:'Cores', metricRam:'Ram', metricGBFree:'GB Free', noTeamMembers:'No team members assigned.', andMore:'…and {count} more' },
    fil: { pingPinging:'Nagpi-ping...', metricLatency:'Latency', metricDatabasePerformance:'Performance ng Database', metricRead:'Basahin', metricWrite:'Isulat', metricDelete:'Burahin', botOverview:'Pangkalahatang-ideya ng Bot', systemInfo:'Impormasyon ng System', metricServers:'Mga Server', metricUsers:'Mga User', metricClusters:'Mga Cluster', metricRamUsage:'Paggamit ng RAM', metricCpuUsage:'Paggamit ng CPU', metricDisk:'Disk', metricSystem:'System', metricCpu:'CPU', metricCores:'Mga Core', metricRam:'RAM', metricGBFree:'GB na Libre', noTeamMembers:'Walang nakatalagang miyembro ng team.', andMore:'…at {count} pa' },
    es: { pingPinging:'Haciendo ping...', metricLatency:'Latencia', metricDatabasePerformance:'Rendimiento de la base de datos', metricRead:'Lectura', metricWrite:'Escritura', metricDelete:'Eliminación', botOverview:'Resumen del bot', systemInfo:'Información del sistema', metricServers:'Servidores', metricUsers:'Usuarios', metricClusters:'Clústeres', metricRamUsage:'Uso de RAM', metricCpuUsage:'Uso de CPU', metricDisk:'Disco', metricSystem:'Sistema', metricCpu:'CPU', metricCores:'Núcleos', metricRam:'RAM', metricGBFree:'GB libres', noTeamMembers:'No hay miembros del equipo asignados.', andMore:'…y {count} más' },
    pt: { pingPinging:'Enviando ping...', metricLatency:'Latência', metricDatabasePerformance:'Desempenho do banco de dados', metricRead:'Leitura', metricWrite:'Gravação', metricDelete:'Exclusão', botOverview:'Visão geral do bot', systemInfo:'Informações do sistema', metricServers:'Servidores', metricUsers:'Usuários', metricClusters:'Clusters', metricRamUsage:'Uso de RAM', metricCpuUsage:'Uso de CPU', metricDisk:'Disco', metricSystem:'Sistema', metricCpu:'CPU', metricCores:'Núcleos', metricRam:'RAM', metricGBFree:'GB livres', noTeamMembers:'Nenhum membro da equipe atribuído.', andMore:'…e mais {count}' },
    fr: { pingPinging:'Ping en cours...', metricLatency:'Latence', metricDatabasePerformance:'Performances de la base de données', metricRead:'Lecture', metricWrite:'Écriture', metricDelete:'Suppression', botOverview:'Aperçu du bot', systemInfo:'Informations système', metricServers:'Serveurs', metricUsers:'Utilisateurs', metricClusters:'Clusters', metricRamUsage:'Utilisation de la RAM', metricCpuUsage:'Utilisation du CPU', metricDisk:'Disque', metricSystem:'Système', metricCpu:'CPU', metricCores:'Cœurs', metricRam:'RAM', metricGBFree:'Go libres', noTeamMembers:'Aucun membre d’équipe attribué.', andMore:'…et {count} de plus' },
    de: { pingPinging:'Ping läuft...', metricLatency:'Latenz', metricDatabasePerformance:'Datenbankleistung', metricRead:'Lesen', metricWrite:'Schreiben', metricDelete:'Löschen', botOverview:'Bot-Übersicht', systemInfo:'Systeminformationen', metricServers:'Server', metricUsers:'Benutzer', metricClusters:'Cluster', metricRamUsage:'RAM-Nutzung', metricCpuUsage:'CPU-Nutzung', metricDisk:'Festplatte', metricSystem:'System', metricCpu:'CPU', metricCores:'Kerne', metricRam:'RAM', metricGBFree:'GB frei', noTeamMembers:'Keine Teammitglieder zugewiesen.', andMore:'…und {count} weitere' },
    ja: { pingPinging:'Ping中...', metricLatency:'レイテンシ', metricDatabasePerformance:'データベース性能', metricRead:'読み取り', metricWrite:'書き込み', metricDelete:'削除', botOverview:'Bot概要', systemInfo:'システム情報', metricServers:'サーバー', metricUsers:'ユーザー', metricClusters:'クラスター', metricRamUsage:'RAM使用量', metricCpuUsage:'CPU使用率', metricDisk:'ディスク', metricSystem:'システム', metricCpu:'CPU', metricCores:'コア数', metricRam:'RAM', metricGBFree:'GB空き', noTeamMembers:'チームメンバーは登録されていません。', andMore:'…ほか{count}人' },
    ko: { pingPinging:'핑 확인 중...', metricLatency:'지연 시간', metricDatabasePerformance:'데이터베이스 성능', metricRead:'읽기', metricWrite:'쓰기', metricDelete:'삭제', botOverview:'봇 개요', systemInfo:'시스템 정보', metricServers:'서버', metricUsers:'사용자', metricClusters:'클러스터', metricRamUsage:'RAM 사용량', metricCpuUsage:'CPU 사용량', metricDisk:'디스크', metricSystem:'시스템', metricCpu:'CPU', metricCores:'코어', metricRam:'RAM', metricGBFree:'GB 여유 공간', noTeamMembers:'지정된 팀 멤버가 없습니다.', andMore:'…외 {count}명' },
    zh: { pingPinging:'正在 Ping...', metricLatency:'延迟', metricDatabasePerformance:'数据库性能', metricRead:'读取', metricWrite:'写入', metricDelete:'删除', botOverview:'机器人概览', systemInfo:'系统信息', metricServers:'服务器', metricUsers:'用户', metricClusters:'集群', metricRamUsage:'内存使用量', metricCpuUsage:'CPU 使用率', metricDisk:'磁盘', metricSystem:'系统', metricCpu:'CPU', metricCores:'核心数', metricRam:'内存', metricGBFree:'GB 可用', noTeamMembers:'尚未分配团队成员。', andMore:'…还有 {count} 个' },
    id: { pingPinging:'Melakukan ping...', metricLatency:'Latensi', metricDatabasePerformance:'Performa Database', metricRead:'Baca', metricWrite:'Tulis', metricDelete:'Hapus', botOverview:'Ringkasan Bot', systemInfo:'Informasi Sistem', metricServers:'Server', metricUsers:'Pengguna', metricClusters:'Cluster', metricRamUsage:'Penggunaan RAM', metricCpuUsage:'Penggunaan CPU', metricDisk:'Disk', metricSystem:'Sistem', metricCpu:'CPU', metricCores:'Core', metricRam:'RAM', metricGBFree:'GB Tersedia', noTeamMembers:'Belum ada anggota tim yang ditetapkan.', andMore:'…dan {count} lainnya' }
};
for (const [language, strings] of Object.entries(METRIC_COMMAND_STRINGS)) Object.assign(STRINGS[language], strings);


const SLASH_DESCRIPTION_STRINGS = {
    en: { descPing:"Check the bot's latency", descBotInfo:"Shows the bot's info", descUserInfo:'Shows detailed information about a user', descUserInfoOption:'The user to get information about', descServerInfo:'Shows detailed information about the server', descAvatar:'Get the avatar of a user', descAvatarOption:'The user to get the avatar from', descBanner:'Get the banner of a user', descBannerOption:'The user to get the banner from' },
    fil: { descPing:'Suriin ang latency ng bot', descBotInfo:'Ipinapakita ang impormasyon ng bot', descUserInfo:'Ipinapakita ang detalyadong impormasyon tungkol sa isang user', descUserInfoOption:'Ang user na kukuhanan ng impormasyon', descServerInfo:'Ipinapakita ang detalyadong impormasyon tungkol sa server', descAvatar:'Kunin ang avatar ng isang user', descAvatarOption:'Ang user na kukuhanan ng avatar', descBanner:'Kunin ang banner ng isang user', descBannerOption:'Ang user na kukuhanan ng banner' },
    es: { descPing:'Comprueba la latencia del bot', descBotInfo:'Muestra la información del bot', descUserInfo:'Muestra información detallada de un usuario', descUserInfoOption:'El usuario del que quieres obtener información', descServerInfo:'Muestra información detallada del servidor', descAvatar:'Obtén el avatar de un usuario', descAvatarOption:'El usuario del que quieres obtener el avatar', descBanner:'Obtén el banner de un usuario', descBannerOption:'El usuario del que quieres obtener el banner' },
    pt: { descPing:'Verifique a latência do bot', descBotInfo:'Mostra as informações do bot', descUserInfo:'Mostra informações detalhadas sobre um usuário', descUserInfoOption:'O usuário sobre o qual deseja obter informações', descServerInfo:'Mostra informações detalhadas do servidor', descAvatar:'Obtenha o avatar de um usuário', descAvatarOption:'O usuário do qual deseja obter o avatar', descBanner:'Obtenha o banner de um usuário', descBannerOption:'O usuário do qual deseja obter o banner' },
    fr: { descPing:'Vérifie la latence du bot', descBotInfo:'Affiche les informations du bot', descUserInfo:'Affiche des informations détaillées sur un utilisateur', descUserInfoOption:'L’utilisateur dont vous souhaitez obtenir les informations', descServerInfo:'Affiche des informations détaillées sur le serveur', descAvatar:'Obtenir l’avatar d’un utilisateur', descAvatarOption:'L’utilisateur dont vous souhaitez obtenir l’avatar', descBanner:'Obtenir la bannière d’un utilisateur', descBannerOption:'L’utilisateur dont vous souhaitez obtenir la bannière' },
    de: { descPing:'Prüft die Latenz des Bots', descBotInfo:'Zeigt Informationen zum Bot', descUserInfo:'Zeigt detaillierte Informationen zu einem Benutzer', descUserInfoOption:'Der Benutzer, zu dem Informationen angezeigt werden sollen', descServerInfo:'Zeigt detaillierte Informationen zum Server', descAvatar:'Ruft den Avatar eines Benutzers ab', descAvatarOption:'Der Benutzer, dessen Avatar abgerufen werden soll', descBanner:'Ruft das Banner eines Benutzers ab', descBannerOption:'Der Benutzer, dessen Banner abgerufen werden soll' },
    ja: { descPing:'Botのレイテンシを確認します', descBotInfo:'Botの情報を表示します', descUserInfo:'ユーザーの詳細情報を表示します', descUserInfoOption:'情報を取得するユーザー', descServerInfo:'サーバーの詳細情報を表示します', descAvatar:'ユーザーのアバターを取得します', descAvatarOption:'アバターを取得するユーザー', descBanner:'ユーザーのバナーを取得します', descBannerOption:'バナーを取得するユーザー' },
    ko: { descPing:'봇 지연 시간을 확인합니다', descBotInfo:'봇 정보를 표시합니다', descUserInfo:'사용자의 자세한 정보를 표시합니다', descUserInfoOption:'정보를 가져올 사용자', descServerInfo:'서버의 자세한 정보를 표시합니다', descAvatar:'사용자의 아바타를 가져옵니다', descAvatarOption:'아바타를 가져올 사용자', descBanner:'사용자의 배너를 가져옵니다', descBannerOption:'배너를 가져올 사용자' },
    zh: { descPing:'检查机器人的延迟', descBotInfo:'显示机器人信息', descUserInfo:'显示用户的详细信息', descUserInfoOption:'要获取信息的用户', descServerInfo:'显示服务器的详细信息', descAvatar:'获取用户头像', descAvatarOption:'要获取头像的用户', descBanner:'获取用户横幅', descBannerOption:'要获取横幅的用户' },
    id: { descPing:'Periksa latensi bot', descBotInfo:'Menampilkan informasi bot', descUserInfo:'Menampilkan informasi terperinci tentang pengguna', descUserInfoOption:'Pengguna yang ingin dilihat informasinya', descServerInfo:'Menampilkan informasi terperinci tentang server', descAvatar:'Ambil avatar pengguna', descAvatarOption:'Pengguna yang avatarnya ingin diambil', descBanner:'Ambil banner pengguna', descBannerOption:'Pengguna yang bannernya ingin diambil' }
};
for (const [language, strings] of Object.entries(SLASH_DESCRIPTION_STRINGS)) Object.assign(STRINGS[language], strings);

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

    // Also translate known phrases embedded in multi-line component text.
    let localizedText = text;
    const staticPhrases = Object.entries(STRINGS.en)
        .filter(([, template]) => typeof template === 'string' && template.length >= 4 && !template.includes('{'))
        .sort((a, b) => b[1].length - a[1].length);
    for (const [key, template] of staticPhrases) {
        const localized = translate(language, key);
        if (localized !== template && localizedText.includes(template)) {
            localizedText = localizedText.split(template).join(localized);
        }
    }
    return localizedText;
}

const DISCORD_LOCALES = {
    es: 'es-ES',
    pt: 'pt-BR',
    fr: 'fr',
    de: 'de',
    ja: 'ja',
    ko: 'ko',
    zh: 'zh-CN',
    id: 'id'
};

function applyCommandLocalizations(builder, visited = new Set()) {
    if (!builder || typeof builder !== 'object' || visited.has(builder)) return builder;
    visited.add(builder);

    let description = typeof builder.description === 'string' ? builder.description : null;
    if (!description && typeof builder.toJSON === 'function') {
        try { description = builder.toJSON()?.description || null; } catch {}
    }

    if (description && typeof builder.setDescriptionLocalizations === 'function') {
        const localizations = {};
        for (const [language, discordLocale] of Object.entries(DISCORD_LOCALES)) {
            const translated = translateText(language, description);
            if (translated !== description) localizations[discordLocale] = translated;
        }
        if (Object.keys(localizations).length) {
            builder.setDescriptionLocalizations(localizations);
        }
    }

    const options = Array.isArray(builder.options)
        ? builder.options
        : Array.isArray(builder.data?.options) ? builder.data.options : [];
    for (const option of options) applyCommandLocalizations(option, visited);
    return builder;
}

const LOCALIZABLE_FIELDS = new Set(['content', 'title', 'description', 'label', 'placeholder', 'text', 'footer', 'author', 'name', 'value']);

function localizePayload(payload, language) {
    if (typeof payload === 'string') return translateText(language, payload);
    if (Array.isArray(payload)) return payload.map(item => localizePayload(item, language));
    if (!payload || typeof payload !== 'object') return payload;
    if (typeof Buffer !== 'undefined' && Buffer.isBuffer(payload)) return payload;

    let source = payload;
    if (typeof payload.toJSON === 'function' && /Builder$/.test(payload.constructor?.name || '')) {
        try { source = payload.toJSON(); } catch { source = payload; }
    } else {
        const prototype = Object.getPrototypeOf(payload);
        if (prototype !== Object.prototype && prototype !== null) return payload;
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

function wrapLocalizedResponses(target, language, methods = ['reply', 'editReply', 'followUp', 'update', 'showModal']) {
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
        } catch { originals.delete(method); }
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

module.exports = { LANGUAGES, STRINGS, translate, translateText, localizePayload, wrapLocalizedResponses, applyCommandLocalizations, getGuildLanguage, clearGuildLanguageCache };
