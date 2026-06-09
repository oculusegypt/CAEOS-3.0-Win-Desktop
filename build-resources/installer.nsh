; CAEOS v4.0 Windows NSIS Installer Script
; Custom install/uninstall hooks

!macro customHeader
  !system "echo Building CAEOS v4.0 Windows Installer"
!macroend

!macro customInit
  ; Check Windows 10 or later
  ReadRegStr $R0 HKLM "SOFTWARE\Microsoft\Windows NT\CurrentVersion" "CurrentMajorVersionNumber"
  ${If} $R0 < 10
    MessageBox MB_OK|MB_ICONEXCLAMATION "CAEOS requires Windows 10 or later."
    Abort
  ${EndIf}
!macroend

!macro customInstall
  ; Create AppData directory for CAEOS settings
  CreateDirectory "$APPDATA\CAEOS"
  ; Write registry info for Add/Remove Programs
  WriteRegStr HKCU "Software\CAEOS" "Version" "4.0.0"
  WriteRegStr HKCU "Software\CAEOS" "InstallPath" "$INSTDIR"
!macroend

!macro customUnInstall
  ; Clean up registry entries
  DeleteRegKey HKCU "Software\CAEOS"
!macroend
