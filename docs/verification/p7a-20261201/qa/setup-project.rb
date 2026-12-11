# 本脚本只生成临时QA工程，不修改生产工程或模拟器业务文件。
require 'xcodeproj'
require 'fileutils'
workspace = File.expand_path(ARGV.fetch(0))
qa_root = File.expand_path(ARGV.fetch(1))
bundle_id = ARGV.fetch(2)
allowed_bundles = ['com.lisBuatoia.WemuaP7Final20261201', 'com.lisBuatoia.WemuaP7Auth20261201']
raise '只允许本批独立QA包名' unless allowed_bundles.include?(bundle_id)
raise '只允许本批临时目录' unless qa_root == '/private/tmp/wemua-p7-ui'
FileUtils.mkdir_p(qa_root)
project_path = qa_root + '/WemuanoneBed.xcodeproj'
FileUtils.rm_rf(project_path)
FileUtils.cp_r(workspace + '/WemuanoneBed/WemuanoneBed.xcodeproj', project_path)
FileUtils.ln_sf(workspace + '/WemuanoneBed/WemuanoneBed', qa_root + '/WemuanoneBed')
FileUtils.cp(File.join(__dir__, 'P7JourneyTests.swift'), qa_root + '/P7JourneyTests.swift')
project = Xcodeproj::Project.open(project_path)
app = project.targets.find { |target| target.name == 'WemuanoneBed' }
app.build_configurations.each do |configuration|
  configuration.build_settings['PRODUCT_BUNDLE_IDENTIFIER'] = bundle_id
  configuration.build_settings['INFOPLIST_KEY_CFBundleDisplayName'] = 'Wemua P7 QA'
end
runner = project.new_target(:ui_test_bundle, 'P7JourneyTests', :ios, '17.0')
runner.add_dependency(app)
runner.build_configurations.each do |configuration|
  configuration.build_settings['TEST_TARGET_NAME'] = 'WemuanoneBed'
  configuration.build_settings['PRODUCT_BUNDLE_IDENTIFIER'] = 'com.lisBuatoia.WemuaP7JourneyRunner'
  configuration.build_settings['GENERATE_INFOPLIST_FILE'] = 'YES'
  configuration.build_settings['SWIFT_VERSION'] = '5.0'
  configuration.build_settings['CODE_SIGNING_ALLOWED'] = 'NO'
  configuration.build_settings['TARGETED_DEVICE_FAMILY'] = '1'
end
runner.source_build_phase.add_file_reference(project.main_group.new_file(qa_root + '/P7JourneyTests.swift'))
['en', 'th'].each do |language|
  destination = qa_root + '/' + language + '.json'
  FileUtils.cp(workspace + '/h5/src/locales/' + language + '.json', destination)
  runner.resources_build_phase.add_file_reference(project.main_group.new_file(destination))
end
project.targets.each do |target|
  target.build_configurations.each do |configuration|
    configuration.build_settings['PRODUCT_NAME'] = target.name
    configuration.build_settings['ONLY_ACTIVE_ARCH'] = 'YES'
  end
end
scheme = Xcodeproj::XCScheme.new
scheme.add_build_target(app)
scheme.add_build_target(runner)
scheme.add_test_target(runner)
scheme.set_launch_target(app)
scheme.save_as(project.path, 'P7Journey')
project.save
