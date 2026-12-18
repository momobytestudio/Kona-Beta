const SUMMON_ANIMATIONS = Object.freeze({
    blue: 'https://cdn.discordapp.com/attachments/1552829756926333118/1583518618296262839/summon_blue.gif?ex=6b26ae22&is=6b255ca2&hm=20de56070b8acf5984c02800e41b2733adda7585bdbd074cec45e0d0eb4209ab&',
    purple: 'https://cdn.discordapp.com/attachments/1552829756926333118/1583518722356940810/summon_purple.gif?ex=6b26ae3b&is=6b255cbb&hm=d7fadc3a131fdc5035035ef2ae5dea084775aab071ce3a2b6261440a03e2c822&',
    gold: 'https://cdn.discordapp.com/attachments/1552829756926333118/1583518789037858926/summon_gold.gif?ex=6b26ae4b&is=6b255ccb&hm=2126aa418d879e2de4cef184134a7ad2ba9ab175953913261282ed4fd94c6fc4&'
});

const SUMMON_ANIMATION_EXPIRES_AT = Object.freeze({
    blue: 1797697058000,
    purple: 1797697083000,
    gold: 1797697099000
});

const SUMMON_ANIMATION_DURATION_MS = 3600;
const SUMMON_ANIMATION_BUFFER_MS = 400;

module.exports = {
    SUMMON_ANIMATIONS,
    SUMMON_ANIMATION_EXPIRES_AT,
    SUMMON_ANIMATION_DURATION_MS,
    SUMMON_ANIMATION_BUFFER_MS
};
