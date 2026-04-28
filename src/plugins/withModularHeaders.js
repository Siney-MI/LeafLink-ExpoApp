const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

/**
 * AI-GENERATED
 * Expo config plugin to add `use_modular_headers!` to the Podfile.
 * This is necessary for Firebase pods when not using frameworks.
 * AI-GENERATED
 */
module.exports = function withModularHeaders(config) {
    return withDangerousMod(config, [
        'ios',
        async (config) => {
            const podfilePath = path.join(
                config.modRequest.projectRoot,
                'ios',
                'Podfile',
            );
            let podfileContent = fs.readFileSync(podfilePath, 'utf-8');

            if (!podfileContent.includes('use_modular_headers!')) {
                // Add use_modular_headers! right after the target definition
                podfileContent = podfileContent.replace(
                    /(target\s+['"].*['"]\s+do)/,
                    `$1\n  use_modular_headers!`,
                );
                fs.writeFileSync(podfilePath, podfileContent);
            }

            return config;
        },
    ]);
};
