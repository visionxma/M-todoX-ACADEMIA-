module.exports = function (api) {
    api.cache(true);
    return {
        presets: ['babel-preset-expo'],
        plugins: [
            // Plugin obrigatório para react-native-reanimated (sempre o último)
            'react-native-reanimated/plugin',
        ],
    };
};
