# frozen_string_literal: true

require "open3"
require "rbconfig"

RSpec.describe "bin/github-activity" do
  let(:script) { File.expand_path("../../bin/github-activity", __dir__) }
  let(:output) { File.expand_path("../../_data/github_activity.json", __dir__) }

  def run_script(env)
    Open3.capture3(env, RbConfig.ruby, script)
  end

  def output_state
    File.exist?(output) ? [File.mtime(output), File.read(output)] : nil
  end

  context "when GITHUB_TOKEN is missing" do
    it "exits non-zero with a message and leaves the data file alone" do
      before_state = output_state

      _stdout, stderr, status = run_script("GITHUB_TOKEN" => "")

      expect(status).not_to be_success
      expect(stderr).to include("set GITHUB_TOKEN")
      expect(output_state).to eq(before_state)
    end
  end
end
