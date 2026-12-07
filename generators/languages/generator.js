import { existsSync } from 'fs';

import { TEMPLATES_WEBAPP_SOURCES_DIR } from 'generator-jhipster';
import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';

export default class extends BaseApplicationGenerator {
  constructor(args, opts, features) {
    super(args, opts, { ...features, sbsBlueprint: true });
  }

  async beforeQueue() {
    await this.dependsOnBootstrap('languages');
  }

  get [BaseApplicationGenerator.WRITING]() {
    return this.asWritingTaskGroup({
      async writingTemplateTask({ application }) {
        const { languages = [], nativeLanguage, clientSrcDir } = application;
        if (!clientSrcDir) {
          throw new Error('clientSrcDir is missing');
        }
        if (application.addTranslation) {
          // JHipster 10: translations are registered through the application instead of read back from the written files.
          for (const { languageTag } of application.translationLanguages) {
            const sourceFile = `${TEMPLATES_WEBAPP_SOURCES_DIR}i18n/${languageTag}/entity-audit.json`;
            application.addTranslation({
              languageTag,
              destinationFile: `${clientSrcDir}i18n/${languageTag}/entity-audit.json`,
              translation: this.fs.readJSON(
                this.templatePath(
                  existsSync(this.templatePath(sourceFile)) ? sourceFile : `${TEMPLATES_WEBAPP_SOURCES_DIR}i18n/en/entity-audit.json`,
                ),
              ),
            });
          }
          return;
        }
        if (!languages.includes(nativeLanguage)) {
          languages.unshift(nativeLanguage);
        }
        const templates = languages.map(language => {
          const sourceLanguage = existsSync(`${this.templatePath()}/${TEMPLATES_WEBAPP_SOURCES_DIR}i18n/${language}/entity-audit.json`)
            ? language
            : 'en';
          return {
            file: `${TEMPLATES_WEBAPP_SOURCES_DIR}i18n/${sourceLanguage}/entity-audit.json`,
            renameTo: `${clientSrcDir}i18n/${language}/entity-audit.json`,
            transform: false,
          };
        });
        if (templates.length > 0) {
          await this.writeFiles({
            sections: {
              customAudit: [
                {
                  templates,
                },
              ],
            },
            context: this,
          });
        }
      },
    });
  }
}
